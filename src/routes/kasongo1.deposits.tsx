import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, X, Copy } from "lucide-react";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin } from "@/context/AdminContext";
import { toast } from "sonner";

export const Route = createFileRoute("/kasongo1/deposits")({
  head: () => ({ meta: [
    { title: "Valnix | Deposit Approvals" },
    { name: "description", content: "Valnix deposit approvals: manage your employee platform." },
    { property: "og:title", content: "Valnix | Deposit Approvals" },
    { property: "og:description", content: "Valnix deposit approvals: manage your employee platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><Deposits /></AdminGate>),
});

function Deposits() {
  const { deposits, approveDeposit, rejectDeposit } = useAdmin();
  const [pendingOnly, setPendingOnly] = useState(true);
  const list = pendingOnly ? deposits.filter((d) => d.status === "Pending") : deposits;

  const copy = (t: string) => { navigator.clipboard.writeText(t); toast.success("Copied to clipboard"); };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-muted-foreground">Deposit Approvals</h1>
          <p className="text-sm text-muted-foreground mt-1">Review and credit incoming USDT deposits</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)} className="accent-primary" />
          Pending only
        </label>
      </header>

      <div className="rounded-2xl border border-border bg-secondary/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground bg-secondary/80">
              <tr>
                <th className="text-left py-3 px-4">User</th>
                <th className="text-left py-3 px-4">Phone</th>
                <th className="text-left py-3 px-4">Amount</th>
                <th className="text-left py-3 px-4">TXID</th>
                <th className="text-left py-3 px-4">Date</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-right py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id} className="border-t border-border/60 hover:bg-secondary/30">
                  <td className="py-3 px-4 font-mono text-xs">{d.userId}</td>
                  <td className="py-3 px-4 text-muted-foreground">{d.phone}</td>
                  <td className="py-3 px-4 font-bold text-primary">${d.amount}</td>
                  <td className="py-3 px-4">
                    <Button variant="ghost" onClick={() => copy(d.txid)} className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary">
                      {d.txid} <Copy size={12} />
                    </Button>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{d.date}</td>
                  <td className="py-3 px-4"><StatusBadge status={d.status} /></td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost"
                        disabled={d.status !== "Pending"}
                        onClick={() => { approveDeposit(d.id); toast.success(`Approved ${d.id}`); }}
                        className="inline-flex items-center gap-1 rounded-md bg-primary/15 text-primary border border-primary/30 px-2.5 py-1 text-xs font-semibold hover:bg-primary/25 disabled:opacity-30"
                      >
                        <Check size={12} /> Approve
                      </Button>
                      <Button variant="ghost"
                        disabled={d.status !== "Pending"}
                        onClick={() => { rejectDeposit(d.id); toast.error(`Rejected ${d.id}`); }}
                        className="inline-flex items-center gap-1 rounded-md bg-destructive/15 text-destructive border border-destructive/30 px-2.5 py-1 text-xs font-semibold hover:bg-destructive/25 disabled:opacity-30"
                      >
                        <X size={12} /> Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-muted-foreground">No deposits to display</td></tr>
              )}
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
    Rejected: "bg-destructive/15 text-destructive border-destructive/30",
  };
  return <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${map[status] || ""}`}>{status}</span>;
}
