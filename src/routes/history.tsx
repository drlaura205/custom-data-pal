import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthGate } from "@/components/AuthGate";
import { useApp, TIERS } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { ChevronLeft } from "@/components/PhotoIcons";
import { ArrowDown, ArrowUp, Gift, Wallet, Send, FileText, Receipt } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: ar("Valnix | Financial Records") },
    { name: "description", content: ar("Valnix financial records: deposits, withdrawals, bonuses and salary additions.") },
    { property: "og:title", content: ar("Valnix | Financial Records") },
    { property: "og:description", content: ar("Valnix financial records: deposits, withdrawals, bonuses and salary additions.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (<AuthGate><History /></AuthGate>),
});

type Tab = "deposits" | "withdrawals" | "additions";
type Tone = "ok" | "wait" | "bad";
interface Row { key: string; title: string; date: string; ts: number; amount: number; sign: 1 | -1; status: string; tone: Tone; icon: "in" | "out" | "gift" }

function formatDate(s: string, timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(s));
  } catch {
    const d = new Date(s);
    const pad = (n: number) => String(n).padStart(2, "0");
    let h = d.getHours(); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
    return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}, ${pad(h)}:${pad(d.getMinutes())} ${ap}`;
  }
}

function depositStatus(s: string): [string, Tone] {
  if (["Approved", "Completed", "Paid"].includes(s)) return ["Deposit Approved", "ok"];
  if (s === "Rejected") return ["Rejected", "bad"];
  return ["Processing", "wait"];
}
function withdrawStatus(s: string): [string, Tone] {
  if (["Approved", "Completed", "Paid"].includes(s)) return ["Withdrawal Approved", "ok"];
  if (s === "Rejected") return ["Rejected", "bad"];
  if (s === "Refunded") return ["Refunded", "ok"];
  return ["Processing", "wait"];
}

function History() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("withdrawals");
  const [deposits, setDeposits] = useState<Row[]>([]);
  const [withdrawals, setWithdrawals] = useState<Row[]>([]);
  const [additions, setAdditions] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeZone, setTimeZone] = useState("UTC");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { timezoneForDialCode } = await import("@/lib/timezone");
      const { data: authData } = await supabase.auth.getUser();
      const tz = timezoneForDialCode(authData?.user?.user_metadata?.dial_code);
      if (!cancelled) setTimeZone(tz);
      const { autoRefundExpired } = await import("@/lib/autoRefundExpired");
      await autoRefundExpired(user.id);
      const sb = supabase as any;
      const [d, w, r, b] = await Promise.all([
        sb.from("deposits").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        sb.from("withdrawals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        sb.from("referral_earnings").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(200),
        sb.from("bonus_additions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(200),
      ]);
      if (cancelled) return;
      const tierPrice = TIERS.find((x) => x.name === user.tier)?.price ?? 0;
      setDeposits((d.data || []).map((x: any) => {
        const [status, tone] = depositStatus(x.status);
        const amt = Number(x.amount) > 0 ? Number(x.amount) : tierPrice;
        return { key: x.id, title: "Deposit", date: formatDate(x.created_at, tz), ts: +new Date(x.created_at), amount: amt, sign: 1, status, tone, icon: "in" } as Row;
      }));
      setWithdrawals((w.data || []).map((x: any) => {
        const [status, tone] = withdrawStatus(x.status);
        return { key: x.id, title: "Withdraw", date: formatDate(x.created_at, tz), ts: +new Date(x.created_at), amount: Number(x.amount), sign: -1, status, tone, icon: "out" } as Row;
      }));
      const adds: Row[] = [
        ...(r.data || []).map((x: any) => ({ key: "r" + x.id, title: "Referral bonus", date: formatDate(x.created_at, tz), ts: +new Date(x.created_at), amount: Number(x.amount), sign: 1, status: "Credited", tone: "ok", icon: "gift" } as Row)),
        ...(b.data || []).map((x: any) => ({ key: "b" + x.id, title: x.kind === "salary" ? "Salary" : "Bonus", date: formatDate(x.created_at, tz), ts: +new Date(x.created_at), amount: Number(x.amount), sign: 1, status: "Credited", tone: "ok", icon: "gift" } as Row)),
      ].sort((a, c) => c.ts - a.ts);
      setAdditions(adds);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!user) return null;
  const list = tab === "deposits" ? deposits : tab === "withdrawals" ? withdrawals : additions;
  const tabs: [Tab, string][] = [["deposits", "Deposit History"], ["withdrawals", "Withdrawal History"], ["additions", "Additions"]];

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-secondary pb-16">
      <div className="bg-gradient-to-br from-primary to-primary/70 px-4 pb-16 pt-3 text-primary-foreground">
        <div className="relative flex items-center">
          <Button variant="ghost" size="icon" className="rounded-full bg-primary-foreground/15" onClick={() => navigate({ to: "/account" })}>
            <ChevronLeft size={24} />
          </Button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-bold">{ar("My Wallet")}</h1>
        </div>
        <p className="mt-5 text-center text-sm opacity-80">{ar("Total balance")}</p>
        <p className="text-center text-3xl font-black">{ar(Number(user.balance || 0).toFixed(2))} <span className="text-sm font-medium">USDT</span></p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link to="/recharge" className="rounded-full bg-primary-foreground/15 py-2.5 text-center font-bold">{ar("Deposit")}</Link>
          <Link to="/withdraw" className="rounded-full bg-primary-foreground/15 py-2.5 text-center font-bold">{ar("Withdraw")}</Link>
        </div>
      </div>

      <div className="-mt-10 px-4">
        <div className="grid grid-cols-4 gap-1 rounded-3xl bg-card p-4 shadow-sm">
          {[
            { label: "Deposit", icon: Wallet, to: "/recharge" as const },
            { label: "Withdraw", icon: Send, to: "/withdraw" as const },
            { label: "Deposit History", icon: FileText, tab: "deposits" as Tab },
            { label: "Withdrawal History", icon: Receipt, tab: "withdrawals" as Tab },
          ].map((a) => {
            const inner = (
              <>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow"><a.icon size={22} /></span>
                <span className="mt-1.5 block text-center text-[11px] font-medium leading-tight text-foreground">{ar(a.label)}</span>
              </>
            );
            return a.to
              ? <Link key={a.label} to={a.to} className="block">{inner}</Link>
              : <button key={a.label} type="button" onClick={() => setTab(a.tab!)} className="block">{inner}</button>;
          })}
        </div>
      </div>

      <div className="mx-4 mt-4 overflow-hidden rounded-3xl bg-card shadow-sm">
        <div className="grid grid-cols-3 border-b border-border">
          {tabs.map(([t, label]) => (
            <button key={t} type="button" onClick={() => setTab(t)} className="relative px-1 py-3 text-[13px] font-semibold">
              <span className={tab === t ? "text-primary" : "text-muted-foreground"}>{ar(label)}</span>
              {tab === t && <span className="absolute bottom-0 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-primary" />}
            </button>
          ))}
        </div>

        {loading && <p className="py-10 text-center text-sm text-muted-foreground">{ar("Loading…")}</p>}
        {!loading && list.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">{ar("No more data")}</p>}
        {!loading && list.map((row) => (
          <div key={row.key} className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5 last:border-0">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${row.sign < 0 ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
              {row.icon === "out" ? <ArrowUp size={20} /> : row.icon === "gift" ? <Gift size={20} /> : <ArrowDown size={20} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-foreground">{ar(row.title)}</p>
              <p className="text-xs text-muted-foreground"><bdi>{row.date}</bdi></p>
            </div>
            <div className="text-right">
              <p className={`font-black ${row.sign < 0 ? "text-destructive" : "text-primary"}`}>
                <bdi>{row.sign < 0 ? "-" : "+"}{row.amount.toFixed(2)}</bdi> <span className="text-[10px] font-medium text-muted-foreground">USDT</span>
              </p>
              <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${row.tone === "ok" ? "bg-primary/10 text-primary" : row.tone === "bad" ? "bg-destructive/10 text-destructive" : "bg-accent/20 text-accent-foreground"}`}>
                {ar(row.status)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
