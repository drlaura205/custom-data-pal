import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Plus, Minus, Ban, ShieldCheck, Wallet, WalletMinimal, KeyRound } from "lucide-react";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin, AdminTier } from "@/context/AdminContext";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { adminResetUserPassword } from "@/lib/admin.functions";

export const Route = createFileRoute("/kasongo1/users")({
  head: () => ({ meta: [
    { title: "Valnix | User Management" },
    { name: "description", content: "Valnix user management: manage your employee platform." },
    { property: "og:title", content: "Valnix | User Management" },
    { property: "og:description", content: "Valnix user management: manage your employee platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><UsersPage /></AdminGate>),
});

const TIERS: AdminTier[] = ["Intern", "C1", "C2", "C3", "C4", "C5"];

function UsersPage() {
  const { users, adjustBalance, adjustCommission, setUserTier, toggleSuspend, toggleWithdraw } = useAdmin();
  const resetPassword = useServerFn(adminResetUserPassword);
  const [q, setQ] = useState("");
  const filtered = users.filter((u) => u.id.toLowerCase().includes(q.toLowerCase()) || u.phone.toLowerCase().includes(q.toLowerCase()));

  const handleResetPassword = async (userId: string, phone: string) => {
    const pwd = window.prompt(`Enter NEW password for ${phone} (min 6 chars):`, "");
    if (!pwd) return;
    if (pwd.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (!window.confirm(`Reset password for ${phone}? This will immediately change their login password.`)) return;
    try {
      await resetPassword({ data: { userId, newPassword: pwd } });
      toast.success(`Password reset for ${phone}`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to reset password");
    }
  };

  const adjust = (id: string, sign: 1 | -1, kind: "main" | "commission") => {
    const v = window.prompt(`${sign === 1 ? "Add" : "Subtract"} ${kind} balance (USDT):`, "10");
    const n = parseFloat(v || "");
    if (!isNaN(n) && n > 0) {
      if (kind === "main") adjustBalance(id, sign * n);
      else adjustCommission(id, sign * n);
      toast.success(`${sign === 1 ? "Added" : "Subtracted"} $${n} (${kind}) for ${id}`);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-muted-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">CRM, balance adjustments, tier & status control</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or phone…"
            className="w-64 rounded-lg bg-secondary/60 border border-border pl-9 pr-3 py-2 text-sm text-muted-foreground outline-none focus:border-primary" />
        </div>
      </header>

      <div className="rounded-2xl border border-border bg-secondary/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground bg-secondary/80">
              <tr>
                <th className="text-left py-3 px-4">User ID</th>
                <th className="text-left py-3 px-4">Phone</th>
                <th className="text-left py-3 px-4">Main</th>
                <th className="text-left py-3 px-4">Commission</th>
                <th className="text-left py-3 px-4">Tier</th>
                <th className="text-left py-3 px-4">Inv Code</th>
                <th className="text-left py-3 px-4">Upline</th>
                <th className="text-left py-3 px-4">Invites</th>
                <th className="text-left py-3 px-4">Active</th>
                <th className="text-left py-3 px-4">Joined</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Withdraw</th>
                <th className="text-right py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-t border-border/60 hover:bg-secondary/30">
                  <td className="py-3 px-4 font-mono text-xs">{u.id}</td>
                  <td className="py-3 px-4 text-muted-foreground">{u.phone}</td>
                  <td className="py-3 px-4 font-bold text-primary">${u.mainBalance.toFixed(2)}</td>
                  <td className="py-3 px-4 font-bold text-primary">${u.commissionBalance.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <select value={u.tier} onChange={(e) => { setUserTier(u.id, e.target.value as AdminTier); toast.success(`Tier updated for ${u.id}`); }}
                      className="bg-secondary border border-border rounded px-2 py-1 text-xs">
                      {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{u.invitationCode}</td>
                  <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{u.upline}</td>
                  <td className="py-3 px-4 text-muted-foreground">{u.totalInvites}</td>
                  <td className="py-3 px-4 text-primary font-semibold">{u.totalActive}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{u.joined}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${u.status === "Active" ? "bg-primary/15 text-primary border-primary/30" : "bg-destructive/15 text-destructive border-destructive/30"}`}>{u.status}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${u.withdrawEnabled ? "bg-primary/15 text-primary border-primary/30" : "bg-secondary/15 text-muted-foreground border-border/30"}`}>{u.withdrawEnabled ? "Enabled" : "Disabled"}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="ghost" onClick={() => adjust(u.id, 1, "main")} title="Add to main" className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25"><Plus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, -1, "main")} title="Subtract from main" className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25"><Minus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, 1, "commission")} title="Add to commission" className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30"><Plus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, -1, "commission")} title="Subtract from commission" className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30"><Minus size={12} /></Button>
                      <Button variant="ghost" onClick={() => { toggleWithdraw(u.id); toast.success(`Withdraw ${u.withdrawEnabled ? "disabled" : "enabled"} for ${u.phone}`); }} title={u.withdrawEnabled ? "Disable withdrawals" : "Enable withdrawals"}
                        className={`p-1.5 rounded ${u.withdrawEnabled ? "bg-secondary/15 text-muted-foreground hover:bg-secondary/25" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        {u.withdrawEnabled ? <WalletMinimal size={12} /> : <Wallet size={12} />}
                      </Button>
                      <Button variant="ghost" onClick={() => handleResetPassword(u.id, u.phone)} title="Reset password"
                        className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25">
                        <KeyRound size={12} />
                      </Button>
                      <Button variant="ghost" onClick={() => { toggleSuspend(u.id); toast.success(`Status toggled for ${u.id}`); }} title="Suspend / Activate"
                        className={`p-1.5 rounded ${u.status === "Active" ? "bg-destructive/15 text-destructive hover:bg-destructive/25" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        {u.status === "Active" ? <Ban size={12} /> : <ShieldCheck size={12} />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={13} className="py-12 text-center text-sm text-muted-foreground">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
