import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthGate } from "@/components/AuthGate";
import { useApp, TIERS } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { ChevronLeft } from "@/components/PhotoIcons";
import { WithdrawalSteps, normalizeWithdrawStatus } from "@/components/WithdrawalSteps";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: ar("Valnix | Financial Records") },
    { name: "description", content: ar("Valnix financial records: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Financial Records") },
    { property: "og:description", content: ar("Valnix financial records: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><History /></AuthGate>),
});

interface Deposit {
  id: string; amount: number; status: string; txid: string | null;
  network: string; created_at: string;
}
interface Withdrawal {
  id: string; amount: number; fee: number; net_amount: number;
  status: string; address: string; network: string; created_at: string;
}

function formatRef(id: string, created_at: string) {
  // Build a numeric-looking ref like 20251028090945xxxxx...
  const d = new Date(created_at);
  const pad = (n: number, l = 2) => String(n).padStart(l, "0");
  const head =
    d.getFullYear().toString() +
    pad(d.getMonth() + 1) + pad(d.getDate()) +
    pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  const tail = id.replace(/\D/g, "").padEnd(6, "0").slice(0, 6);
  return `${head}${tail}…`;
}

function formatDate(s: string) {
  const d = new Date(s);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function statusLabel(s: string, kind: "d" | "w") {
  if (kind === "w") {
    if (s === "Approved" || s === "Paid" || s === "Completed") return "Paid";
    if (s === "Rejected") return "Rejected";
    return "Pending";
  }
  if (s === "Approved" || s === "Completed" || s === "Paid") return "Completed";
  if (s === "Rejected") return "Rejected";
  return "Pending";
}

function effectiveDepositAmount(amount: number, tier: string) {
  const d = Number(amount) || 0;
  if (d > 0) return d;
  const t = TIERS.find((x) => x.name === tier);
  if (t && t.price > 0) return t.price;
  return 0;
}

function History() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"deposits" | "withdrawals">("deposits");
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { autoRefundExpired } = await import("@/lib/autoRefundExpired");
      await autoRefundExpired(user.id);
      const [d, w] = await Promise.all([
        supabase.from("deposits").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("withdrawals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      if (cancelled) return;
      setDeposits((d.data as Deposit[]) || []);
      setWithdrawals((w.data as Withdrawal[]) || []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!user) return null;

  const mainBalance = Number(user.balance || 0);
  const commission = Number(user.referralRewards || 0);

  const list = tab === "deposits"
    ? deposits.map((d) => ({
        key: d.id,
        ref: formatRef(d.id, d.created_at),
        amount: Number(d.amount),
        date: formatDate(d.created_at),
        status: statusLabel(d.status, "d"),
        rawStatus: d.status,
      }))
    : withdrawals.map((w) => ({
        key: w.id,
        ref: formatRef(w.id, w.created_at),
        amount: Number(w.amount),
        date: formatDate(w.created_at),
        status: statusLabel(w.status, "w"),
        rawStatus: w.status,
      }));

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-gradient-to-br from-secondary via-secondary to-secondary pb-16">
      {/* Header */}
      <div className="relative flex items-center bg-card px-4 py-3.5">
        <Button variant="ghost" onClick={() => navigate({ to: "/account" })}>
          <ChevronLeft size={26} className="text-muted-foreground" />
        </Button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold text-foreground">{ar("My wallet")}</h1>
      </div>

      {/* Balance + Actions card */}
      <div className="px-4 pt-3">
        <div className="rounded-2xl bg-secondary/60 backdrop-blur-sm p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div>
              <p className="text-3xl font-black text-primary tracking-normal">
                {ar(mainBalance.toFixed(4))}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{ar("Main Wallet")}</p>
            </div>
            <div>
              <p className="text-3xl font-black text-primary tracking-normal">
                {ar(commission.toFixed(4))}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{ar("Commission Wallet")}</p>
            </div>
          </div>
          <div className="mt-3 border-t border-border/40" />
          <div className="grid grid-cols-2 mt-3 text-center text-base font-bold">
            <Link to="/recharge" className="text-primary hover:opacity-90">{ar("Recharge")}</Link>
            <Link to="/withdraw" className="text-foreground hover:opacity-90 border-l border-border/40">{ar("Withdrawal")}</Link>
          </div>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="mt-4 grid grid-cols-2 bg-secondary/30 backdrop-blur-sm">
        {ar((["deposits", "withdrawals"] as const).map((t) => {
          const active = tab === t;
          const label = t === "deposits" ? "Recharge record" : "Withdrawal record";
          return (
            <Button variant="ghost"
              key={t}
              onClick={() => setTab(t)}
              className="relative py-3 text-center text-[15px] font-semibold"
            >
              <span className={active ? "text-primary font-bold" : "text-muted-foreground"}>
                {ar(label)}
              </span>
              {ar(active && (
                <span className="absolute bottom-1.5 left-1/2 h-1 w-16 -translate-x-1/2 rounded-full bg-primary" />
              ))}
            </Button>
          );
        }))}
      </div>

      {/* List */}
      <div className="px-3 mt-3 space-y-2.5">
        {ar(loading && (
          <p className="text-center text-sm text-muted-foreground py-10">{ar("Loading…")}</p>
        ))}

        {ar(!loading && list.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-10">{ar("No more data")}</p>
        ))}

        {ar(!loading && list.map((row) => (
          <div
            key={row.key}
            className="rounded-2xl bg-card px-4 py-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-medium text-muted-foreground truncate">{ar(row.ref)}</p>
              <p className="text-[12px] font-medium text-muted-foreground whitespace-nowrap">{ar(row.date)}</p>
            </div>
            <div className="mt-1 flex items-end justify-between">
              <p className="text-2xl font-bold text-primary">
                {ar(tab === "deposits"
                  ? effectiveDepositAmount(row.amount, user.tier).toFixed(2)
                  : row.amount.toFixed(2))} <span className="text-xs text-muted-foreground font-normal">{ar("USDT")}</span>
              </p>
              {ar(tab === "deposits" && (
                <p className={`text-sm font-bold ${row.status === "Completed" ? "text-primary" : row.status === "Rejected" ? "text-destructive" : "text-primary"}`}>
                  {ar(row.status)}
                </p>
              ))}
            </div>
            {ar(tab === "withdrawals" && (
              <div className="mt-3 pt-3 border-t border-border">
                <WithdrawalSteps status={normalizeWithdrawStatus(row.rawStatus)} />
              </div>
            ))}
          </div>
        )))}

        {ar(!loading && list.length > 0 && (
          <p className="text-center text-xs text-muted-foreground py-4">{ar("No more data")}</p>
        ))}
      </div>
    </div>
  );
}
