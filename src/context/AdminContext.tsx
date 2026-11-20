import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TIERS, type Tier } from "@/lib/equipment";
import { MIN_WITHDRAWAL } from "@/lib/withdrawWindow";

export type ReqStatus = "Pending" | "Approved" | "Rejected" | "Paid";
export type AdminTier = Tier;

export interface DepositReq {
  id: string;
  userId: string;
  phone: string;
  amount: number;
  txid: string;
  date: string;
  status: ReqStatus;
}

export interface WithdrawReq {
  id: string;
  userId: string;
  phone: string;
  name: string;
  tier: AdminTier;
  amount: number;
  fee: number;
  netAmount: number;
  address: string;
  network: string;
  date: string;
  status: ReqStatus;
}

export interface AdminUser {
  id: string;
  phone: string;
  name: string;
  uplineName: string;
  balance: number;
  mainBalance: number;
  commissionBalance: number;
  tier: AdminTier;
  upline: string;
  joined: string;
  status: "Active" | "Suspended";
  totalEarnings: number;
  taskCount: number;
  withdrawEnabled: boolean;
  totalInvites: number;
  totalActive: number;
  invitationCode: string;
}

export interface SystemSettings {
  dailyRates: Record<Tier, number>;
  walletAddress: string;
  minWithdrawal: number;
  feeRate: number;
}

interface AdminState {
  isAdmin: boolean;
  checked: boolean;
  loading: boolean;
  login: (u: string, p: string) => Promise<boolean>;
  logout: () => Promise<void>;
  deposits: DepositReq[];
  withdrawals: WithdrawReq[];
  users: AdminUser[];
  settings: SystemSettings;
  approveDeposit: (id: string) => Promise<void>;
  rejectDeposit: (id: string) => Promise<void>;
  payWithdrawal: (id: string) => Promise<void>;
  rejectWithdrawal: (id: string) => Promise<void>;
  adjustBalance: (userId: string, delta: number) => Promise<void>;
  adjustCommission: (userId: string, delta: number) => Promise<void>;
  setUserTier: (userId: string, tier: AdminTier) => Promise<void>;
  toggleSuspend: (userId: string) => Promise<void>;
  toggleWithdraw: (userId: string) => Promise<void>;
  updateSettings: (s: Partial<SystemSettings>) => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AdminState | null>(null);

// Synthetic admin email used only for the admin account.
const ADMIN_EMAIL = "bruffen@gic.local";
const ADMIN_PASSWORD = "bruffen#202#6";

const fmtDate = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toISOString().slice(0, 16).replace("T", " ");
};

const defaultSettings: SystemSettings = {
  dailyRates: Object.fromEntries(TIERS.map((tier) => [tier.name, tier.rewardPerTask])) as Record<Tier, number>,
  walletAddress: "",
  minWithdrawal: MIN_WITHDRAWAL,
  feeRate: 0.08,
};

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deposits, setDeposits] = useState<DepositReq[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawReq[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);

  const checkAdminRole = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    return !!data;
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [profilesR, depositsR, withdrawalsR, settingsR] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("deposits").select("*").order("created_at", { ascending: false }),
        supabase.from("withdrawals").select("*").order("created_at", { ascending: false }),
        supabase.from("app_settings").select("*").eq("id", 1).maybeSingle(),
      ]);

      const profileMap = new Map<string, any>();
      (profilesR.data || []).forEach((p: any) => profileMap.set(p.id, p));

      const allProfiles = profilesR.data || [];

      // invite code -> profile, for resolving upline names
      const profileByCode = new Map<string, any>();
      allProfiles.forEach((p: any) => {
        if (p.my_code) profileByCode.set(p.my_code, p);
      });

      // code -> direct invitees
      const invitesByCode = new Map<string, any[]>();
      allProfiles.forEach((p: any) => {
        const up = p.invitation_code;
        if (!up) return;
        if (!invitesByCode.has(up)) invitesByCode.set(up, []);
        invitesByCode.get(up)!.push(p);
      });

      // Users with an approved/paid deposit = recharged
      const rechargedIds = new Set<string>();
      (depositsR.data || []).forEach((d: any) => {
        if ((d.status === "Approved" || d.status === "Paid") && Number(d.amount) > 0) {
          rechargedIds.add(d.user_id);
        }
      });
      const hasRecharged = (p: any) =>
        rechargedIds.has(p.id) || (p.tier && p.tier !== "Intern");

      setUsers(
        allProfiles.map((p: any) => {
          const bal = Number(p.balance) || 0;
          const comm = Number(p.referral_rewards) || 0;

          const levelA = invitesByCode.get(p.my_code) || [];
          const levelB = levelA.flatMap((a: any) => invitesByCode.get(a.my_code) || []);
          const levelC = levelB.flatMap((b: any) => invitesByCode.get(b.my_code) || []);
          const allDownline = [...levelA, ...levelB, ...levelC];

          return {
            id: p.id,
            phone: p.phone,
            name: p.full_name || "—",
            uplineName: (p.invitation_code && profileByCode.get(p.invitation_code)?.full_name) || "—",
            balance: bal,
            mainBalance: Math.max(0, bal - comm),
            commissionBalance: comm,
            tier: (p.tier || "Intern") as AdminTier,
            upline: p.invitation_code || "—",
            joined: (p.created_at || "").slice(0, 10),
            status: p.suspended ? "Suspended" : "Active",
            totalEarnings: Number(p.total_earnings) || 0,
            taskCount: Number(p.task_count) || 0,
            withdrawEnabled: !!p.withdraw_enabled,
            totalInvites: allDownline.filter(hasRecharged).length,
            totalActive: levelA.filter(hasRecharged).length,
            invitationCode: p.my_code || "—",
          };
        }),
      );

      setDeposits(
        (depositsR.data || []).map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          phone: profileMap.get(d.user_id)?.phone || "—",
          amount: Number(d.amount),
          txid: d.txid || "",
          date: fmtDate(d.created_at),
          status: d.status as ReqStatus,
        })),
      );

      setWithdrawals(
        (withdrawalsR.data || []).map((w: any) => ({
          id: w.id,
          userId: w.user_id,
          phone: profileMap.get(w.user_id)?.phone || "—",
          name: profileMap.get(w.user_id)?.full_name || "—",
          tier: (profileMap.get(w.user_id)?.tier || "Intern") as AdminTier,
          amount: Number(w.amount),
          fee: Number(w.fee),
          netAmount: Number(w.net_amount),
          address: w.address || "",
          network: w.network || "",
          date: fmtDate(w.created_at),
          status: w.status as ReqStatus,
        })),
      );

      if (settingsR.data) {
        const s: any = settingsR.data;
        const rates = s.tier_rates || {};
        setSettings({
          dailyRates: Object.fromEntries(TIERS.map((tier) => [tier.name, Number(rates[tier.name] ?? tier.rewardPerTask)])) as Record<Tier, number>,
          walletAddress: s.deposit_address || "",
          minWithdrawal: MIN_WITHDRAWAL,
          feeRate: Number(s.withdrawal_fee_rate ?? 0.08),
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Bootstrap from existing session
  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!mounted) return;
      const uid = session?.user?.id;
      if (!uid) {
        setIsAdmin(false);
        return;
      }
      // defer role check
      setTimeout(async () => {
        const ok = await checkAdminRole(uid);
        if (!mounted) return;
        setIsAdmin(ok);
        if (ok) refresh();
      }, 0);
    });

    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const ok = await checkAdminRole(session.user.id);
          if (!mounted) return;
          setIsAdmin(ok);
          if (ok) refresh();
        }
      } finally {
        if (mounted) setChecked(true);
      }
    })();

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [checkAdminRole, refresh]);

  // Realtime subscriptions while admin
  useEffect(() => {
    if (!isAdmin) return;
    const ch = supabase
      .channel("admin-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "deposits" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "withdrawals" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "app_settings" }, () => refresh())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [isAdmin, refresh]);

  const login = async (u: string, p: string) => {
    // Accept "Bruffen" username or full email; password must match.
    const email = (u || "").includes("@") ? u : (u.toLowerCase() === "bruffen" ? ADMIN_EMAIL : `${u.toLowerCase()}@gic.local`);
    const password = p;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) return false;
    const ok = await checkAdminRole(data.user.id);
    setIsAdmin(ok);
    if (ok) await refresh();
    else await supabase.auth.signOut();
    return ok;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  const approveDeposit = async (id: string) => {
    await supabase.rpc("admin_approve_deposit", { _deposit_id: id });
    await refresh();
  };
  const rejectDeposit = async (id: string) => {
    await supabase.rpc("admin_reject_deposit", { _deposit_id: id });
    await refresh();
  };
  const payWithdrawal = async (id: string) => {
    const { error } = await supabase.rpc("admin_pay_withdrawal", { _id: id });
    if (error) throw error;
    await refresh();
  };
  const rejectWithdrawal = async (id: string) => {
    const { error } = await supabase.rpc("admin_reject_withdrawal", { _id: id });
    if (error) throw error;
    await refresh();
  };
  const adjustBalance = async (userId: string, delta: number) => {
    await supabase.rpc("admin_adjust_balance", { _user_id: userId, _delta: delta });
    await refresh();
  };
  const adjustCommission = async (userId: string, delta: number) => {
    await supabase.rpc("admin_adjust_commission", { _user_id: userId, _delta: delta });
    await refresh();
  };
  const setUserTier = async (userId: string, tier: AdminTier) => {
    await supabase.rpc("admin_set_tier", { _user_id: userId, _tier: tier });
    await refresh();
  };
  const toggleSuspend = async (userId: string) => {
    await supabase.rpc("admin_toggle_suspend", { _user_id: userId });
    await refresh();
  };
  const toggleWithdraw = async (userId: string) => {
    await supabase.rpc("admin_toggle_withdraw", { _user_id: userId });
    await refresh();
  };
  const updateSettings = async (s: Partial<SystemSettings>) => {
    const merged = { ...settings, ...s };
    await supabase
      .from("app_settings")
      .update({
        tier_rates: merged.dailyRates,
        deposit_address: merged.walletAddress,
        min_withdrawal: MIN_WITHDRAWAL,
        withdrawal_fee_rate: merged.feeRate,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    await refresh();
  };

  return (
    <Ctx.Provider
      value={{
        isAdmin, checked, loading, login, logout,
        deposits, withdrawals, users, settings,
        approveDeposit, rejectDeposit, payWithdrawal, rejectWithdrawal,
        adjustBalance, adjustCommission, setUserTier, toggleSuspend, toggleWithdraw, updateSettings, refresh,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAdmin() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin must be inside AdminProvider");
  return c;
}
