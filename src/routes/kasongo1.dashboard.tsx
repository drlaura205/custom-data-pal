import { ar } from "@/lib/arabic";
import { createFileRoute } from "@tanstack/react-router";
import { Users, Wallet, TrendingUp, AlertCircle } from "lucide-react";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin } from "@/context/AdminContext";
import { TIERS } from "@/lib/equipment";

export const Route = createFileRoute("/kasongo1/dashboard")({
  head: () => ({ meta: [
    { title: ar("Valnix | Admin Dashboard") },
    { name: "description", content: ar("Valnix admin dashboard: manage your employee platform.") },
    { property: "og:title", content: ar("Valnix | Admin Dashboard") },
    { property: "og:description", content: ar("Valnix admin dashboard: manage your employee platform.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><Dashboard /></AdminGate>),
});

function Dashboard() {
  const { users, deposits, withdrawals } = useAdmin();
  const activeInvest = users.reduce((s, u) => s + (TIERS.find((tier) => tier.name === u.tier)?.price || 0), 0);
  const sysBal = users.reduce((s, u) => s + u.balance, 0);
  const pending = deposits.filter((d) => d.status === "Pending").length + withdrawals.filter((w) => w.status === "Pending").length;

  const cards = [
    { label: "Total Members", value: users.length.toString(), icon: Users, accent: "from-primary/20 to-primary/5", iconClr: "text-primary" },
    { label: "Active Investments", value: `$${activeInvest.toLocaleString()}`, icon: TrendingUp, accent: "from-primary/20 to-primary/5", iconClr: "text-primary" },
    { label: "System Balance (USDT)", value: `$${sysBal.toFixed(2)}`, icon: Wallet, accent: "from-primary/20 to-primary/5", iconClr: "text-primary" },
    { label: "Pending Requests", value: pending.toString(), icon: AlertCircle, accent: "from-primary/30 to-primary/5", iconClr: "text-destructive", danger: pending > 0 },
  ];

  const recent = [...deposits.slice(0, 3).map((d) => ({ ...d, type: "Deposit" as const })), ...withdrawals.slice(0, 3).map((w) => ({ ...w, type: "Withdrawal" as const }))]
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-muted-foreground">{ar("Dashboard")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{ar("Real-time platform metrics & activity")}</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ar(cards.map((c) => (
          <div key={c.label} className={`relative rounded-2xl border border-border bg-gradient-to-br ${c.accent} p-5 overflow-hidden`}>
            {ar(c.danger && <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-destructive animate-pulse" />)}
            <c.icon className={c.iconClr} size={20} />
            <p className="mt-3 text-xs uppercase tracking-normal text-muted-foreground">{ar(c.label)}</p>
            <p className="mt-1 text-2xl font-black text-muted-foreground">{ar(c.value)}</p>
          </div>
        )))}
      </div>

      <div className="rounded-2xl border border-border bg-secondary/60 p-5">
        <h2 className="text-sm font-bold text-muted-foreground mb-4">{ar("Recent Activity")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="text-left py-2 px-2">{ar("Type")}</th>
                <th className="text-left py-2 px-2">{ar("User")}</th>
                <th className="text-left py-2 px-2">{ar("Amount")}</th>
                <th className="text-left py-2 px-2">{ar("Date")}</th>
                <th className="text-left py-2 px-2">{ar("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {ar(recent.map((r) => (
                <tr key={`${r.type}-${r.id}`} className="border-b border-border/60">
                  <td className="py-2.5 px-2"><span className={`text-xs px-2 py-0.5 rounded-md ${r.type === "Deposit" ? "bg-primary/15 text-primary" : "bg-primary/15 text-primary"}`}>{ar(r.type)}</span></td>
                  <td className="py-2.5 px-2 font-mono text-xs">{ar(r.userId)}</td>
                  <td className="py-2.5 px-2 font-semibold">${ar(r.amount)}</td>
                  <td className="py-2.5 px-2 text-muted-foreground text-xs">{ar(r.date)}</td>
                  <td className="py-2.5 px-2"><StatusBadge status={r.status} /></td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Pending: "bg-primary/15 text-primary border-primary/30",
    Approved: "bg-primary/15 text-primary border-primary/30",
    Paid: "bg-primary/15 text-primary border-primary/30",
    Rejected: "bg-destructive/15 text-destructive border-destructive/30",
  };
  return <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${map[status] || ""}`}>{ar(status)}</span>;
}
