import { createContext, useContext, useEffect, useState, useRef, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";


import { TIERS, getDailyWorkLimit, getWorkReward, getCompletedDailyWork, type Tier } from "@/lib/equipment";
import { MIN_WITHDRAWAL } from "@/lib/withdrawWindow";
import { requestWithdrawal } from "@/lib/withdrawal.functions";
export { TIERS, DAILY_WORK_LIMIT } from "@/lib/equipment";
export type { Tier, TierInfo } from "@/lib/equipment";

// UI shape kept compatible with existing pages
export interface User {
  id: string;
  phone: string;
  invitationCode: string;
  myCode: string;
  balance: number;
  tier: Tier;
  walletAddress: string;
  walletAddressBep20: string;
  fundPassword: string;
  todayEarnings: number;
  totalEarnings: number;
  taskCount: number;
  taskRewards: number;
  referralRewards: number;
  tasksCompletedToday: number;
  lastTaskDate: string;
  suspended: boolean;
  withdrawEnabled: boolean;
  createdAt: string;
  machines: Tier[]; // owned, unexpired paid machines
  runsToday: Record<string, number>; // credited runs per machine today (UTC)
}

interface AppState {
  user: User | null;
  isAuthed: boolean;
  loading: boolean;
  register: (data: { phone: string; password: string; invitationCode: string; name?: string; email?: string; dialCode?: string }) => Promise<{ ok: boolean; msg: string }>;
  login: (phone: string, password: string) => Promise<{ ok: boolean; msg: string }>;
  logout: () => Promise<void>;
  updateUser: (patch: Partial<User>) => Promise<void>;
  upgradeTier: (tier: Tier) => Promise<{ ok: boolean; msg: string }>;
  completeTask: (reward: number, tier: Tier) => Promise<{ ok: boolean; msg: string }>;
  withdraw: (amount: number, fundPwd: string, walletType?: "Main" | "Commission", network?: "TRC-20" | "BEP-20", minWithdrawal?: number) => Promise<{ ok: boolean; msg: string }>;
  submitDeposit: (amount: number, txid: string, network?: "TRC-20" | "BEP-20", screenshot?: File | null) => Promise<{ ok: boolean; msg: string }>;
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

// Phone -> synthetic email for Supabase Auth
function phoneToEmail(phone: string) {
  const clean = phone.replace(/\D/g, "");
  return `${clean}@gic.local`;
}

function rowToUser(row: any): User {
  return {
    id: row.id,
    phone: row.phone,
    invitationCode: row.invitation_code || "",
    myCode: row.my_code,
    balance: Number(row.balance),
    tier: row.tier as Tier,
    walletAddress: row.wallet_address || "",
    walletAddressBep20: row.wallet_address_bep20 || "",
    fundPassword: row.fund_password || "",
    todayEarnings: Number(row.today_earnings),
    totalEarnings: Number(row.total_earnings),
    taskCount: row.task_count,
    taskRewards: Number(row.task_rewards),
    referralRewards: Number(row.referral_rewards),
    tasksCompletedToday: row.tasks_completed_today,
    lastTaskDate: row.last_task_date || "",
    suspended: !!row.suspended,
    withdrawEnabled: !!row.withdraw_enabled,
    createdAt: row.created_at || "",
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const creditInFlight = useRef(false);

  const loadProfile = useCallback(async (uid: string) => {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
    if (error) {
      console.error("load profile error", error);
      setUser(null);
      return;
    }
    if (!data) { setUser(null); return; }
    const today = new Date().toISOString().slice(0, 10);
    const [{ data: owned }, { data: runs }] = await Promise.all([
      (supabase as any).from("user_machines").select("tier, expires_at").eq("user_id", uid),
      (supabase as any).from("task_completions").select("tier").eq("user_id", uid).gte("completed_at", `${today}T00:00:00Z`),
    ]);
    const machines = ((owned || []) as { tier: Tier; expires_at: string }[])
      .filter((m) => new Date(m.expires_at).getTime() > Date.now()).map((m) => m.tier).sort();
    const runsToday: Record<string, number> = {};
    for (const r of (runs || []) as { tier: string | null }[]) if (r.tier) runsToday[r.tier] = (runsToday[r.tier] || 0) + 1;
    setUser({ ...rowToUser(data), machines, runsToday });
  }, []);

  useEffect(() => {
    // Set up listener BEFORE getSession
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      if (sess?.user) {
        // defer to avoid deadlock
        setTimeout(() => loadProfile(sess.user.id), 0);
      } else {
        setUser(null);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        loadProfile(data.session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const register: AppState["register"] = async ({ phone, password, invitationCode, name, email: contactEmail, dialCode }) => {
    const email = phoneToEmail(phone);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { phone, invitation_code: invitationCode, full_name: name, contact_email: contactEmail, dial_code: dialCode },
      },
    });
    if (error) return { ok: false, msg: error.message };
    return { ok: true, msg: "Account created!" };
  };

  const login: AppState["login"] = async (phone, password) => {
    const email = phoneToEmail(phone);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, msg: error.message };
    return { ok: true, msg: "Welcome back!" };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const refresh = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  const updateUser: AppState["updateUser"] = async (patch) => {
    if (!user) return;
    const dbPatch: any = {};
    if (patch.walletAddress !== undefined) dbPatch.wallet_address = patch.walletAddress;
    if (patch.walletAddressBep20 !== undefined) dbPatch.wallet_address_bep20 = patch.walletAddressBep20;
    if (patch.fundPassword !== undefined) dbPatch.fund_password = patch.fundPassword;
    if (patch.tier !== undefined) dbPatch.tier = patch.tier;
    if (patch.balance !== undefined) dbPatch.balance = patch.balance;
    const { error } = await supabase.from("profiles").update(dbPatch).eq("id", user.id);
    if (error) {
      console.error("updateUser", error);
      throw new Error(error.message);
    }
    await refresh();
  };

  const upgradeTier: AppState["upgradeTier"] = async (tier) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    const info = TIERS.find((t) => t.name === tier);
    if (!info || info.locked || info.price === 0) return { ok: false, msg: "Machine unavailable" };
    if (user.balance < info.price) return { ok: false, msg: "Insufficient balance" };
    const { error } = await supabase.rpc("upgrade_tier", { _tier: tier, _price: info.price });
    if (error) return { ok: false, msg: error.message };
    // Clear today's local job state so the task list reflects the new allowance
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      localStorage.removeItem(`job-state:${user.id}:${todayKey}`);
    } catch {}
    await refresh();
    return { ok: true, msg: `Upgraded to ${tier}` };
  };

  const completeTask: AppState["completeTask"] = async (reward, tier) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    if (creditInFlight.current) return { ok: false, msg: "Your work is still being credited." };
    creditInFlight.current = true;
    try {
      const { error } = await (supabase as any).rpc("complete_task", { _reward: reward, _tier: tier });
      if (error) return { ok: false, msg: error.message };
      await refresh();
      return { ok: true, msg: `+$${reward.toFixed(2)} credited` };
    } catch {
      return { ok: false, msg: "Could not confirm credit. Refresh your account before trying again." };
    } finally {
      creditInFlight.current = false;
    }
  };

  const withdraw: AppState["withdraw"] = async (amount, fundPwd, walletType = "Main", network = "TRC-20", minWithdrawal = MIN_WITHDRAWAL) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    if (!Number.isFinite(amount) || amount < minWithdrawal) return { ok: false, msg: `Minimum withdrawal is $${minWithdrawal}` };
    try {
      await requestWithdrawal({ data: { amount, fundPwd, walletType: walletType as "Main" | "Commission", network: network as "TRC-20" | "BEP-20" } });
    } catch (error: any) {
      return { ok: false, msg: error?.message || "Withdrawal failed" };
    }
    await refresh();
    return { ok: true, msg: "Withdrawal submitted. Processing 1–36 hours." };
  };


  const submitDeposit: AppState["submitDeposit"] = async (amount, txid, network = "TRC-20", screenshot = null) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    let screenshotUrl: string | null = null;
    if (screenshot) {
      const ext = (screenshot.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("deposit-proofs").upload(path, screenshot, { contentType: screenshot.type });
      if (!upErr) screenshotUrl = `deposit-proofs/${path}`;
      else console.warn("screenshot upload failed", upErr.message);
    }
    const base: Record<string, unknown> = { user_id: user.id, amount, txid, network };
    let { error } = await (supabase as any).from("deposits").insert(screenshotUrl ? { ...base, screenshot_url: screenshotUrl } : base);
    if (error && screenshotUrl && /screenshot_url/.test(error.message)) {
      ({ error } = await (supabase as any).from("deposits").insert(base));
    }
    if (error) return { ok: false, msg: error.message };
    return { ok: true, msg: "Deposit submitted for review" };
  };

  return (
    <AppContext.Provider
      value={{
        user, isAuthed: !!session, loading,
        register, login, logout, updateUser,
        upgradeTier, completeTask, withdraw, submitDeposit, refresh,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
