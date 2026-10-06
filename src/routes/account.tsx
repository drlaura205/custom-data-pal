import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { InstallAppDialog } from "@/components/InstallAppDialog";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Users, IdCard, Wallet, Banknote, Factory, Lock, ShieldCheck,
   FileText, ClipboardList, Network, LogOut, Download,
} from "@/components/PhotoIcons";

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

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Identity */}
      <div className="flex items-center gap-3">
        <IdCard size={48} />
        <div>
          <p className="text-base font-black text-foreground">{user.myCode || user.phone}</p>
          <p className="text-xs text-muted-foreground">Level {user.tier} · {purchase ? `${fmtDay(purchase.start)} ~ ${fmtDay(purchase.end)}` : "—"}</p>
        </div>
      </div>

      {/* Wallet card */}
      <div className="overflow-hidden rounded-3xl bg-card shadow-card">
        <div className="grid grid-cols-2 gap-3 bg-gradient-to-br from-foreground to-primary p-5 text-primary-foreground">
          <div>
            <p className="text-sm text-primary-foreground/80">Main Wallet</p>
            <p className="mt-1 text-3xl font-black">{user.balance.toFixed(2)} <span className="text-xs font-bold">USDT</span></p>
          </div>
          <div>
            <p className="text-sm text-primary-foreground/80">Commission Wallet</p>
            <p className="mt-1 text-3xl font-black">{user.referralRewards.toFixed(2)} <span className="text-xs font-bold">USDT</span></p>
          </div>
        </div>
        <div className="grid grid-cols-4 py-4">
          <MenuIcon to="/recharge" icon={Wallet} label="Recharge" />
          <MenuIcon to="/withdraw" icon={Banknote} label="Withdraw" />
          <MenuIcon to="/history" icon={FileText} label="Records" />
          <MenuIcon to="/history" icon={ClipboardList} label="Bill" />
        </div>
      </div>

      {/* Earnings */}
      <Section title="Earnings">
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Today" value={earn.today} />
          <StatBox label="Yesterday" value={earn.yesterday} />
          <StatBox label="This week" value={earn.week} />
          <StatBox label="This month" value={earn.month} />
          <StatBox label="Total revenue" value={user.totalEarnings} />
          <StatBox label="Team commission" value={user.taskRewards * 0.1} />
        </div>
      </Section>

      <Section title="Quick Actions">
        <div className="grid grid-cols-4 gap-y-5">
          <MenuIcon to="/personal-info" icon={IdCard} label={<>Account<br/>Settings</>} />
          <MenuIcon to="/invite" icon={Users} label={<>Invite<br/>Friends</>} />
          <MenuIcon to="/team" icon={Network} label="My Team" />
          <MenuIcon to="/join" icon={Factory} label="Equipment" />
        </div>
      </Section>

      <Section title="Security center">
        <div className="grid grid-cols-4 gap-y-5">
          <MenuIcon to="/fund-password" icon={Lock} label={<>Transaction<br/>Password</>} />
          <MenuIcon to="/wallet-address" icon={ShieldCheck} label={<>TRC20<br/>Address</>} />
          <MenuIcon to="/wallet-address-bep20" icon={ShieldCheck} label={<>BEP20<br/>Address</>} />
           <Button variant="ghost" type="button" onClick={() => setInstallOpen(true)} className="flex h-auto flex-col items-center gap-1.5 p-0 active:scale-95 transition">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent"><Download size={24} /></span>
            <span className="text-center text-[11px] font-medium leading-tight text-foreground">Get the<br/>App</span>
           </Button>
        </div>
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <Button asChild variant="outline" className="h-14 gap-3"><Link to="/kyc"><IdCard size={30} />KYC</Link></Button>
        <Button asChild variant="outline" className="h-14 gap-3"><Link to="/personal-info"><Lock size={30} />Personal information</Link></Button>
      </div>

      <Button variant="ghost"
        onClick={() => { logout(); nav({ to: "/login" }); }}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-card py-3 text-sm font-bold text-destructive shadow"
      >
        <LogOut size={18} /> Log out
      </Button>

      <InstallAppDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-4 shadow-card">
      <h2 className="mb-4 text-lg font-bold text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold text-foreground">{value.toFixed(2)}</p>
    </div>
  );
}

function MenuIcon({ to, icon: Icon, label }: { to: string; icon: any; label: React.ReactNode }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
        <Icon size={24} />
      </span>
      <span className="text-center text-[11px] font-medium leading-tight text-foreground">{label}</span>
    </Link>
  );
}
