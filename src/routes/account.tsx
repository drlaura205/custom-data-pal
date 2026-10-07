import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { InstallAppDialog } from "@/components/InstallAppDialog";
import { useApp, TIERS } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Users, IdCard, Wallet, Banknote, Factory, Lock, ShieldCheck,
   FileText, Network, LogOut, Download,
} from "@/components/PhotoIcons";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: ar("Valnix | My Account") },
    { name: "description", content: ar("Valnix my account: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | My Account") },
    { property: "og:description", content: ar("Valnix my account: access your employee account, work items and earnings.") },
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

function Account() {
  const { user, logout } = useApp();
  const nav = useNavigate();
  const [installOpen, setInstallOpen] = useState(false);
  const [earn, setEarn] = useState({ today: 0, yesterday: 0, week: 0, month: 0 });
  const [purchase, setPurchase] = useState<{ start: Date; end: Date } | null>(null);
  const [identity, setIdentity] = useState<{ name: string; deposits: number | null }>({ name: "", deposits: null });

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIdentity({ name: "", deposits: null });
    Promise.all([
      supabase.auth.getUser(),
      supabase.from("deposits").select("amount").eq("user_id", user.id).eq("status", "Approved"),
    ]).then(([account, deposits]) => {
      if (!active) return;
      const name = account.data.user?.user_metadata.full_name;
      setIdentity({
        name: typeof name === "string" ? name : "",
        deposits: deposits.error ? null : (deposits.data ?? []).reduce((sum, deposit) => sum + Number(deposit.amount || 0), 0),
      });
    });
    return () => { active = false; };
  }, [user?.id]);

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
      const end = new Date(start.getTime() + (TIERS.find((tier) => tier.name === "Intern")?.durationDays ?? 1) * 24 * 60 * 60 * 1000);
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
        const days = TIERS.find((tier) => tier.name === user.tier)?.durationDays ?? 250;
        const end = new Date(start); end.setDate(end.getDate() + days);
        setPurchase({ start, end });
      });
  }, [user?.id, user?.tier, user?.createdAt]);

  if (!user) return null;


  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Identity */}
      <div className="flex items-center gap-3">
        <IdCard size={48} />
        <div className="min-w-0 flex-1">
          <p className="break-words text-base font-black text-foreground">{identity.name || "—"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{ar("Invitation code")} · <bdi>{user.myCode || user.phone}</bdi></p>
          <p className="mt-1 text-xs text-muted-foreground">{ar("Level")} <bdi>{ar(user.tier)}</bdi> · <bdi>{purchase ? `${fmtDay(purchase.start)} ~ ${fmtDay(purchase.end)}` : "—"}</bdi></p>
        </div>
      </div>

      {/* Wallet card */}
      <div className="overflow-hidden rounded-3xl bg-card shadow-card">
        <div className="grid grid-cols-2 gap-4 bg-gradient-to-br from-foreground to-primary p-5 text-primary-foreground">
          <div className="min-w-0">
            <p className="text-sm text-primary-foreground/80">{ar("Total deposit")}</p>
            <p className="mt-1 break-words text-2xl font-black"><bdi>{identity.deposits === null ? "—" : identity.deposits.toFixed(2)}</bdi></p>
            <p className="mt-1 text-xs font-bold text-primary-foreground/80">USDT</p>
          </div>
          <div className="min-w-0 border-s border-primary-foreground/20 ps-4">
            <p className="text-sm text-primary-foreground/80">{ar("Total balance")}</p>
            <p className="mt-1 break-words text-2xl font-black"><bdi>{(user.balance + user.referralRewards).toFixed(2)}</bdi></p>
            <p className="mt-1 text-xs font-bold text-primary-foreground/80">USDT</p>
          </div>
        </div>
        <div className="grid grid-cols-3 py-4">
          <MenuIcon to="/recharge" icon={Wallet} label={ar("Recharge")} />
          <MenuIcon to="/withdraw" icon={Banknote} label={ar("Withdraw")} />
          <MenuIcon to="/history" icon={FileText} label={ar("Records")} />
        </div>
      </div>

      {/* Earnings */}
      <Section title={ar("Earnings")}>
        <div className="grid grid-cols-2 gap-3">
           <StatBox label={ar("Today's earnings")} value={earn.today} />
           <StatBox label={ar("Yesterday's earnings")} value={earn.yesterday} />
           <StatBox label={ar("This week's earnings")} value={earn.week} />
           <StatBox label={ar("This month's earnings")} value={earn.month} />
          <StatBox label={ar("Total revenue")} value={user.totalEarnings} />
          <StatBox label={ar("Team commission")} value={user.taskRewards * 0.1} />
        </div>
      </Section>

      <Section title={ar("Quick Actions")}>
        <div className="grid grid-cols-4 gap-y-5">
          <MenuIcon to="/personal-info" icon={IdCard} label={ar(<>{ar("Account")}<br/>{ar("Settings")}</>)} />
          <MenuIcon to="/invite" icon={Users} label={ar(<>{ar("Invite")}<br/>{ar("Friends")}</>)} />
          <MenuIcon to="/team" icon={Network} label={ar("My Team")} />
          <MenuIcon to="/join" icon={Factory} label={ar("Equipment")} />
        </div>
      </Section>

      <Section title={ar("Security center")}>
        <div className="grid grid-cols-4 gap-y-5">
          <MenuIcon to="/fund-password" icon={Lock} label={ar(<>{ar("Transaction")}<br/>{ar("Password")}</>)} />
           <MenuIcon to="/personal-info" icon={IdCard} label={ar(<>{ar("Personal")}<br/>{ar("information")}</>)} />
           <MenuIcon to="/kyc" icon={ShieldCheck} label={ar("KYC")} />
           <Button variant="ghost" type="button" onClick={() => setInstallOpen(true)} className="flex h-auto flex-col items-center gap-1.5 p-0 active:scale-95 transition">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent"><Download size={24} /></span>
            <span className="text-center text-[11px] font-medium leading-tight text-foreground">{ar("Get the")}<br/>{ar("App")}</span>
           </Button>
        </div>
      </Section>

      <Button variant="ghost"
        onClick={() => { logout(); nav({ to: "/login" }); }}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-card py-3 text-sm font-bold text-destructive shadow"
      >
        <LogOut size={18} />{ar("Log out")}</Button>

      <InstallAppDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-4 shadow-card">
      <h2 className="mb-4 text-lg font-bold text-foreground">{ar(title)}</h2>
      {ar(children)}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <p className="text-xs text-muted-foreground">{ar(label)}</p>
      <p className="mt-1 text-xl font-bold text-foreground">{ar(value.toFixed(2))}</p>
    </div>
  );
}

function MenuIcon({ to, icon: Icon, label }: { to: string; icon: any; label: React.ReactNode }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
        <Icon size={24} />
      </span>
      <span className="text-center text-[11px] font-medium leading-tight text-foreground">{ar(label)}</span>
    </Link>
  );
}
