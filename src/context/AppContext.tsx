import { createContext, useContext, useEffect, useState, useRef, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";


import { TIERS, getDailyWorkLimit, getWorkReward, isInternTrialExpired, type Tier } from "@/lib/equipment";
import { MIN_WITHDRAWAL } from "@/lib/withdrawWindow";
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
  completeTask: (reward: number) => Promise<{ ok: boolean; msg: string }>;
  withdraw: (amount: number, fundPwd: string, walletType?: "Main" | "Commission", network?: "TRC-20" | "BEP-20") => Promise<{ ok: boolean; msg: string }>;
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
    setUser(data ? rowToUser(data) : null);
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
      return;
    }
    await refresh();
  };

  const upgradeTier: AppState["upgradeTier"] = async (tier) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    const info = TIERS.find((t) => t.name === tier);
    if (!info || info.locked) return { ok: false, msg: "Machine unavailable" };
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

  const completeTask: AppState["completeTask"] = async (reward) => {
    if (!user) return { ok: false, msg: "Not logged in" };
    if (creditInFlight.current) return { ok: false, msg: "Your work is still being credited." };
    creditInFlight.current = true;
    try {
      const { data: profile, error: profileError } = await supabase.from("profiles")
        .select("tasks_completed_today, last_task_date, task_count, created_at, tier").eq("id", user.id).maybeSingle();
      if (profileError) return { ok: false, msg: profileError.message };
      if (!profile) return { ok: false, msg: "Profile not found" };
      const today = new Date().toISOString().slice(0, 10);
      const done = profile.tier === "Intern" ? Number(profile.task_count || 0) : profile.last_task_date === today ? Number(profile.tasks_completed_today || 0) : 0;
      const info = TIERS.find((tier) => tier.name === profile.tier);
      if (!info) return { ok: false, msg: "Machine level not found" };
      if (info.name === "Intern" && isInternTrialExpired(profile.created_at || "")) return { ok: false, msg: "Intern trial expired. Upgrade to continue." };
      if (done >= getDailyWorkLimit(info)) return { ok: false, msg: info.name === "Intern" ? "Both Intern tasks are complete. Upgrade to continue." : "All three daily runs are complete. Come back tomorrow." };
      const runReward = getWorkReward(info, done);
      const { error } = await supabase.rpc("complete_task", { _reward: runReward });
      if (error) return { ok: false, msg: error.message };
      await refresh();
      return { ok: true, msg: `+$${runReward.toFixed(2)} credited` };
    } catch {
      return { ok: false, msg: "Could not confirm credit. Refresh your account before trying again." };
    } finally {
      creditInFlight.current = false;
    }
  };

  const withdraw: AppState["withdraw"] = async (amount, fundPwd, walletType = "Main", network = "TRC-20") => {
    if (!user) return { ok: false, msg: "Not logged in" };
    if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL) return { ok: false, msg: `Minimum withdrawal is $${MIN_WITHDRAWAL}` };
    try {
      // Re-read latest profile to avoid stale checks
      const { data: profile, error: pErr } = await (supabase as any)
        .from("profiles")
        .select("id, balance, referral_rewards, wallet_address, wallet_address_bep20, fund_password, withdraw_enabled")
        .eq("id", user.id)
        .maybeSingle();
      if (pErr) return { ok: false, msg: pErr.message };
      if (!profile) return { ok: false, msg: "Profile not found" };
      if (!profile.withdraw_enabled) return { ok: false, msg: "Please contact the hiring manager" };
      if ((profile.fund_password || "") !== fundPwd) return { ok: false, msg: "Incorrect fund password" };

      const walletAddress = network === "BEP-20" ? profile.wallet_address_bep20 : profile.wallet_address;
      if (!walletAddress) return { ok: false, msg: `Please set your ${network} wallet address first` };

      const balance = Number(profile.balance || 0);
      const commission = Number(profile.referral_rewards || 0);
      const mainBalance = Math.max(0, balance - commission);
      const available = walletType === "Commission" ? commission : mainBalance;
      if (amount - available > 0.001) return { ok: false, msg: `Insufficient ${walletType} Wallet balance` };

      // Block if any pending/processing on either network
      const { count, error: cErr } = await (supabase as any)
        .from("withdrawals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("status", ["Pending", "pending", "Processing", "processing"]);
      if (cErr) return { ok: false, msg: cErr.message };
      if ((count || 0) > 0) return { ok: false, msg: "You already have a pending withdrawal. Wait until it's processed before requesting another." };

      // One withdrawal per day (regardless of wallet/network); refunded ones don't count
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const { count: todayCount, error: tErr } = await (supabase as any)
        .from("withdrawals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", startOfDay.toISOString())
        .not("status", "in", "(Rejected,rejected,Failed,failed,Cancelled,cancelled)");
      if (tErr) return { ok: false, msg: tErr.message };
      if ((todayCount || 0) > 0) return { ok: false, msg: "You can only make one withdrawal per day. Try again tomorrow." };

      const fee = Number((amount * 0.08).toFixed(2));
      const netAmount = Number((amount - fee).toFixed(2));

      // Insert withdrawal first so balance isn't deducted if insert fails
      const { error: insErr } = await (supabase as any).from("withdrawals").insert({
        user_id: user.id,
        amount,
        fee,
        net_amount: netAmount,
        address: walletAddress,
        network,
        wallet_type: walletType,
        status: "Pending",
      });
      if (insErr) return { ok: false, msg: insErr.message };

      // Deduct balance
      const nextProfile: Record<string, number> = {
        balance: Number((balance - amount).toFixed(4)),
      };
      if (walletType === "Commission") {
        nextProfile.referral_rewards = Number((commission - amount).toFixed(4));
      }
      const { error: updErr } = await (supabase as any)
        .from("profiles")
        .update(nextProfile)
        .eq("id", user.id);
      if (updErr) return { ok: false, msg: updErr.message };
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
      if (!upErr) screenshotUrl = supabase.storage.from("deposit-proofs").getPublicUrl(path).data.publicUrl;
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
