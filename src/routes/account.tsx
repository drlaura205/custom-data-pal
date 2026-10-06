import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { InstallAppDialog } from "@/components/InstallAppDialog";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Users, IdCard, Wallet, Banknote,
  FileText, ClipboardList, Network, LogOut, Download,
} from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Valnix | My Account" },
    { name: "description", content: "Valnix my account: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | My Account" },
    { property: "og:description", content: "Valnix my account: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><Account /></MobileShell>
    </AuthGate>
  ),
});

const fmtDay = (d: Date) => d.toISOString().slice(0, 10);
const TIER_DAYS: Record<string, number> = {
  Intern: 2, C1: 365, C2: 365, C3: 365, C4: 365, C5: 365,
};

const AVATAR_ICONS = [
  { bg: "bg-foreground", el: <span className="text-foreground text-2xl">♪</span> }, // TikTok
  { bg: "bg-primary", el: <span className="text-foreground text-2xl">💬</span> }, // WhatsApp
  { bg: "bg-gradient-to-tr from-primary via-primary to-primary", el: <span className="text-foreground text-xl">📷</span> }, // Instagram
  { bg: "bg-foreground", el: <span className="text-primary text-2xl">♫</span> }, // Spotify
  { bg: "bg-primary", el: <span className="text-foreground text-xl">🛍</span> }, // Shopee
  { bg: "bg-primary", el: <span className="text-foreground font-black text-xl">f</span> }, // Facebook
  { bg: "bg-primary", el: <span className="text-foreground text-xl">✈</span> }, // Telegram
  { bg: "bg-destructive", el: <span className="text-foreground text-xl">▶</span> }, // YouTube
  { bg: "bg-gradient-to-br from-primary to-primary", el: <span className="h-6 w-6 rounded-full bg-card" /> },
  { bg: "bg-card", el: <span className="text-primary font-display italic text-3xl">e</span> },
];

function Account() {
  const { user, logout } = useApp();
  const nav = useNavigate();
  const [installOpen, setInstallOpen] = useState(false);
  const [earn, setEarn] = useState({ today: 0, yesterday: 0, week: 0, month: 0 });
  const [purchase, setPurchase] = useState<{ start: Date; end: Date } | null>(null);

  useEffect(() => {
    if (!user) return;
    const now = new Date();
    const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
    const startYest = new Date(startToday); startYest.setDate(startYest.getDate() - 1);
    const startWeek = new Date(startToday); startWeek.setDate(startWeek.getDate() - ((startToday.getDay() + 6) % 7));
    const startMonth = new Date(startToday); startMonth.setDate(startMonth.getDate() - 29);
    Promise.all([
      supabase
        .from("task_completions")
        .select("reward, completed_at")
        .eq("user_id", user.id)
        .gte("completed_at", startMonth.toISOString()),
      supabase
        .from("referral_earnings")
        .select("amount, created_at")
        .eq("user_id", user.id)
        .gte("created_at", startMonth.toISOString()),
    ]).then(([tc, re]) => {
      let t = 0, y = 0, w = 0, m = 0;
      const add = (ts: number, rw: number) => {
        m += rw;
        if (ts >= startWeek.getTime()) w += rw;
        if (ts >= startToday.getTime()) t += rw;
        else if (ts >= startYest.getTime()) y += rw;
      };
      for (const r of tc.data || []) add(new Date(r.completed_at).getTime(), Number(r.reward));
      for (const r of re.data || []) add(new Date(r.created_at).getTime(), Number(r.amount));
      setEarn({ today: t, yesterday: y, week: w, month: m });
    });
  }, [user?.id, user?.todayEarnings, user?.referralRewards]);

  useEffect(() => {
    if (!user) return;
    if (user.tier === "Intern") {
      const start = user.createdAt ? new Date(user.createdAt) : new Date();
      const end = new Date(start); end.setDate(end.getDate() + (TIER_DAYS.Intern ?? 2));
      setPurchase({ start, end });
      return;
    }
    supabase
      .from("deposits")
      .select("created_at, reviewed_at, status")
      .eq("user_id", user.id)
      .eq("status", "Approved")
      .order("reviewed_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (!data || !data.length) { setPurchase(null); return; }
        const d = data[0];
        const start = new Date(d.reviewed_at || d.created_at);
        const days = TIER_DAYS[user.tier] ?? 30;
        const end = new Date(start); end.setDate(end.getDate() + days);
        setPurchase({ start, end });
      });
  }, [user?.id, user?.tier, user?.createdAt]);

  if (!user) return null;

  // Stable per-user random icon
  const seed = (user.id || user.phone || "x").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const avatar = AVATAR_ICONS[seed % AVATAR_ICONS.length];

  return (
    <div className="pb-6">
      {/* Header with avatar + ID + tier */}
      <div className="bg-gradient-to-b from-secondary to-secondary px-5 pt-6 pb-4">
        <div className="flex flex-col items-center">
          <span className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow overflow-hidden ${avatar.bg}`}>
            {avatar.el}
          </span>
          <p className="mt-2 text-lg font-black text-foreground">{user.myCode || user.phone}</p>
        </div>


        <div className="mt-3 flex items-start justify-between">
          <div>
            <p className="text-sm text-foreground">Main Wallet(USDT)</p>
            <p className="text-3xl font-black text-primary">{user.balance.toFixed(2)}</p>
          </div>
          <p className="text-3xl font-black text-primary">{user.tier}</p>
        </div>

        <div className="mt-2">
          <p className="text-sm text-foreground">Commission Wallet(USDT)</p>
          <p className="text-3xl font-black text-primary">{user.referralRewards.toFixed(2)}</p>

          <p className="mt-1 text-xs text-foreground">Effective date:{purchase ? `${fmtDay(purchase.start)}~${fmtDay(purchase.end)}` : " —"}</p>
        </div>
      </div>

      {/* Stats + cards section */}
      <div className="bg-gradient-to-b from-secondary via-secondary to-secondary px-4 pt-4">
        {/* 2x2 earnings */}
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Yesterday's earnings" value={earn.yesterday} />
          <StatBox label="Today's earnings" value={earn.today} />
          <StatBox label="This month's earnings" value={earn.month} />
          <StatBox label="This week's earnings" value={earn.week} />
        </div>


        {/* 3 wide cards */}
        <div className="mt-3 grid grid-cols-3 gap-3">
          <WideBox label="Total revenue" value={user.totalEarnings.toFixed(2)} />
          <WideBox label={<>Subordinate<br/>task<br/>commission</>} value={(user.taskRewards * 0.1).toFixed(2)} />
          <WideBox label={<>Referral<br/>rebate</>} value={user.referralRewards.toFixed(2)} />
        </div>

        {/* 3x3 icon menu */}
        <div className="mt-6 grid grid-cols-3 gap-y-5">
          <MenuIcon to="/invite" icon={Users} label={<>Invite<br/>friends</>} tint="from-primary to-primary" />
          <MenuIcon to="/personal-info" icon={IdCard} label={<>Personal<br/>information</>} tint="from-primary to-primary" />
          <MenuIcon to="/recharge" icon={Wallet} label="Recharge" tint="from-primary to-primary" />
          <MenuIcon to="/withdraw" icon={Banknote} label="Withdrawal" tint="from-primary to-primary" />
          <MenuIcon to="/history" icon={FileText} label={<>Financial<br/>Records</>} tint="from-primary to-primary" />
          <MenuIcon to="/history" icon={ClipboardList} label={<>Daily<br/>statement</>} tint="from-primary to-primary" />
          <MenuIcon to="/team" icon={Network} label={<>Team<br/>Reports</>} tint="from-primary to-primary" />
          
          <Button variant="ghost" onClick={() => setInstallOpen(true)} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary text-foreground shadow-md">
              <Download size={26} />
            </span>
            <span className="text-[11px] font-medium text-foreground text-center leading-tight">App<br/>Download</span>
          </Button>
        </div>

        <Button variant="ghost"
          onClick={() => { logout(); nav({ to: "/login" }); }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-card/70 py-3 text-sm font-bold text-destructive shadow active:scale-95"
        >
          <LogOut size={18} /> Log out
        </Button>
      </div>

      <InstallAppDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-secondary/40 backdrop-blur p-4 shadow-card">
      <p className="text-xs text-foreground/90">{label}</p>
      <p className="mt-3 text-2xl font-bold text-foreground">{value.toFixed(2)}</p>
    </div>
  );
}

function WideBox({ label, value }: { label: React.ReactNode; value: string }) {
  return (
    <div className="rounded-2xl bg-secondary/40 backdrop-blur p-3 shadow-card min-h-[120px] flex flex-col">
      <p className="text-xs text-foreground/90 leading-tight">{label}</p>
      <p className="mt-auto text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function MenuIcon({ to, icon: Icon, label, tint }: { to: string; icon: any; label: React.ReactNode; tint: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tint} text-foreground shadow-md`}>
        <Icon size={26} />
      </span>
      <span className="text-[11px] font-medium text-foreground text-center leading-tight">{label}</span>
    </Link>
  );
}
