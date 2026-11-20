import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, X, Copy, Wallet, Play } from "lucide-react";
import { tierDisplayLabel } from "@/lib/machines";
import { buildQuickPayQueue, payoutNetAmount, trustWalletLink } from "@/lib/quickPayQueue";
import { QuickPayQueueModal } from "@/components/QuickPayQueueModal";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin, type WithdrawReq } from "@/context/AdminContext";
import { toast } from "sonner";

export const Route = createFileRoute("/kasongo1/withdrawals")({
  head: () => ({ meta: [
    { title: ar("Valnix | Withdrawal Requests") },
    { name: "description", content: ar("Valnix withdrawal requests: manage your employee platform.") },
    { property: "og:title", content: ar("Valnix | Withdrawal Requests") },
    { property: "og:description", content: ar("Valnix withdrawal requests: manage your employee platform.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><Withdrawals /></AdminGate>),
});

function Withdrawals() {
  const { withdrawals, payWithdrawal, rejectWithdrawal } = useAdmin();
  const [pendingOnly, setPendingOnly] = useState(true);
  const [queueOpen, setQueueOpen] = useState(false);
  const [queueSnapshot, setQueueSnapshot] = useState<WithdrawReq[]>([]);
  const list = pendingOnly ? withdrawals.filter((w) => w.status === "Pending") : withdrawals;
  const pendingList = withdrawals.filter((w) => w.status === "Pending");
  const pendingCount = pendingList.length;
  const uniqueUsersCount = new Set(pendingList.map((w) => w.userId)).size;
  const pendingFiveQueue = useMemo(() => buildQuickPayQueue(withdrawals, 5), [withdrawals]);
  const copy = (t: string) => { navigator.clipboard.writeText(t); toast.success(ar("Address copied")); };
  const startQueue = () => {
    if (pendingFiveQueue.length === 0) return;
    setQueueSnapshot(pendingFiveQueue);
    setQueueOpen(true);
  };
  const handlePayRow = async (id: string) => {
    try {
      await payWithdrawal(id);
      toast.success(ar(`Marked ${id} as Paid`));
    } catch {
      toast.error(ar("Could not mark as Paid"));
    }
  };
  const handleRejectRow = async (id: string) => {
    try {
      await rejectWithdrawal(id);
      toast.error(ar(`Refunded ${id}`));
    } catch {
      toast.error(ar("Could not refund withdrawal"));
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-muted-foreground">{ar("Withdrawal Requests")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{ar("Process outgoing TRC-20 USDT payouts")}</p>
        </div>
        <div className="flex items-center flex-wrap gap-3">
          <Button
            onClick={startQueue}
            disabled={pendingFiveQueue.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold"
          >
            <Play size={13} />
            {ar("Start $5 Queue")} ({pendingFiveQueue.length} {ar("pending")})
          </Button>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-primary/30 bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold">
              {pendingCount} {ar("pending")}</span>
            <span className="rounded-md border border-primary/30 bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold">
              {ar(uniqueUsersCount)} {ar(uniqueUsersCount === 1 ? "person" : "people")}
            </span>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)} className="accent-primary" />{ar("Pending only")}</label>
        </div>
      </header>

      <div className="rounded-2xl border border-border bg-secondary/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground bg-secondary/80">
              <tr>
                <th className="text-left py-3 px-4">{ar("Name")}</th>
                <th className="text-left py-3 px-4">{ar("Phone")}</th>
                <th className="text-left py-3 px-4">{ar("Level")}</th>
                <th className="text-left py-3 px-4">{ar("Amount")}</th>
                <th className="text-left py-3 px-4">{ar("TRC-20 Address")}</th>
                <th className="text-left py-3 px-4">{ar("Network")}</th>
                <th className="text-left py-3 px-4">{ar("Date")}</th>
                <th className="text-left py-3 px-4">{ar("Status")}</th>
                <th className="text-right py-3 px-4">{ar("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {ar(list.map((w) => (
                <tr key={w.id} className="border-t border-border/60 hover:bg-secondary/30">
                  <td className="py-3 px-4 font-semibold text-muted-foreground"><bdi>{w.name}</bdi></td>
                  <td className="py-3 px-4 text-muted-foreground"><bdi>{w.phone}</bdi></td>
                  <td className="py-3 px-4"><span className="text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border bg-primary/15 text-primary border-primary/30"><bdi>{ar(tierDisplayLabel(w.tier))}</bdi></span></td>

                  <td className="py-3 px-4 font-bold text-primary">${ar(w.amount)}</td>
                  <td className="py-3 px-4">
                    {w.address ? (
                      <Button variant="ghost" onClick={() => copy(w.address)} className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary">
                         <bdi>{w.address.slice(0, 10)}…{w.address.slice(-8)}</bdi> <Copy size={12} />
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{ar(w.network || "—")}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{ar(w.date)}</td>
                  <td className="py-3 px-4"><StatusBadge status={w.status} /></td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      {w.status === "Pending" && (
                        <a
                          href={trustWalletLink(w.address, payoutNetAmount(w), w.network)}
                          target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-2.5 py-1 text-xs font-semibold hover:opacity-90"
                        >
                          <Wallet size={12} />{ar("Pay in Trust Wallet")}</a>
                      )}
                      <Button variant="ghost"
                        disabled={w.status !== "Pending"}
                        onClick={() => handlePayRow(w.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-primary/15 text-primary border border-primary/30 px-2.5 py-1 text-xs font-semibold hover:bg-primary/25 disabled:opacity-30"
                      >
                        <Check size={12} />{ar("Mark Paid")}</Button>
                      <Button variant="ghost"
                        disabled={w.status !== "Pending"}
                        onClick={() => handleRejectRow(w.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-destructive/15 text-destructive border border-destructive/30 px-2.5 py-1 text-xs font-semibold hover:bg-destructive/25 disabled:opacity-30"
                      >
                        <X size={12} />{ar("Refund")}</Button>
                    </div>
                  </td>
                </tr>
              )))}
              {ar(list.length === 0 && (
                <tr><td colSpan={9} className="py-12 text-center text-sm text-muted-foreground">{ar("No withdrawals to display")}</td></tr>

              ))}
            </tbody>
          </table>
        </div>
      </div>
      <QuickPayQueueModal
        open={queueOpen}
        onOpenChange={setQueueOpen}
        initialQueue={queueSnapshot}
        liveWithdrawals={withdrawals}
        onPay={payWithdrawal}
        onReject={rejectWithdrawal}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Pending: "bg-primary/15 text-primary border-primary/30",
    Paid: "bg-primary/15 text-primary border-primary/30",
    Rejected: "bg-destructive/15 text-destructive border-destructive/30",
    Cancelled: "bg-destructive/15 text-destructive border-destructive/30",
    Failed: "bg-destructive/15 text-destructive border-destructive/30",
  };
  return <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${map[status] || ""}`}>{ar(status)}</span>;
}
