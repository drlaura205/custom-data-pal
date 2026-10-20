import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Plus, Minus, Ban, ShieldCheck, Wallet, WalletMinimal, KeyRound, Gift, BadgeCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin, AdminTier } from "@/context/AdminContext";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { adminResetUserPassword } from "@/lib/admin.functions";
import { TIERS } from "@/lib/equipment";

export const Route = createFileRoute("/kasongo1/users")({
  head: () => ({ meta: [
    { title: ar("Valnix | User Management") },
    { name: "description", content: ar("Valnix user management: manage your employee platform.") },
    { property: "og:title", content: ar("Valnix | User Management") },
    { property: "og:description", content: ar("Valnix user management: manage your employee platform.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><UsersPage /></AdminGate>),
});


function UsersPage() {
  const { users, adjustBalance, adjustCommission, setUserTier, toggleSuspend, toggleWithdraw, refresh } = useAdmin();
  const resetPassword = useServerFn(adminResetUserPassword);
  const [q, setQ] = useState("");
  const filtered = users.filter((u) => u.id.toLowerCase().includes(q.toLowerCase()) || u.phone.toLowerCase().includes(q.toLowerCase()) || u.name.toLowerCase().includes(q.toLowerCase()));

  const handleResetPassword = async (userId: string, phone: string) => {
    const pwd = window.prompt(`أدخل كلمة المرور الجديدة لـ ${phone} (6 أحرف على الأقل):`, "");
    if (!pwd) return;
    if (pwd.length < 6) { toast.error(ar("Password must be at least 6 characters")); return; }
    if (!window.confirm(`إعادة تعيين كلمة المرور لـ ${phone}؟ سيُغيّر هذا كلمة مرور تسجيل الدخول فورًا.`)) return;
    try {
      await resetPassword({ data: { userId, newPassword: pwd } });
      toast.success(ar(`Password reset for ${phone}`));
    } catch (e: any) {
      toast.error(ar(e?.message || "Failed to reset password"));
    }
  };

  const [grants, setGrants] = useState<Set<string>>(new Set());
  useEffect(() => {
    (supabase as any).from("early_withdrawal_grants").select("user_id").then(({ data }: any) => setGrants(new Set((data || []).map((r: any) => r.user_id))));
  }, []);
  const toggleGrant = async (id: string, phone: string) => {
    const { data, error } = await (supabase as any).rpc("admin_toggle_early_withdraw", { _user_id: id });
    if (error) { toast.error(ar(error.message || "Failed")); return; }
    setGrants((g) => { const n = new Set(g); data ? n.add(id) : n.delete(id); return n; });
    toast.success(ar(data ? `$2 intern withdrawal activated for ${phone}` : `$2 intern withdrawal removed for ${phone}`));
  };

  const [walletGrants, setWalletGrants] = useState<Set<string>>(new Set());
  useEffect(() => {
    (supabase as any).from("wallet_change_grants").select("user_id").then(({ data }: any) => setWalletGrants(new Set((data || []).map((r: any) => r.user_id))));
  }, []);
  const toggleWalletGrant = async (id: string, phone: string) => {
    const { data, error } = await (supabase as any).rpc("admin_toggle_wallet_change", { _user_id: id });
    if (error) { toast.error(ar(error.message || "Failed")); return; }
    setWalletGrants((g) => { const n = new Set(g); data ? n.add(id) : n.delete(id); return n; });
    toast.success(ar(data ? `${phone} can now change withdrawal address once` : `Address change removed for ${phone}`));
  };

  const [addFor, setAddFor] = useState<{ id: string; phone: string } | null>(null);
  const [addAmt, setAddAmt] = useState("");
  const [addKind, setAddKind] = useState<"bonus" | "salary">("bonus");
  const [addNote, setAddNote] = useState("");
  const [adding, setAdding] = useState(false);
  const submitAddition = async () => {
    const n = parseFloat(addAmt);
    if (!addFor || isNaN(n) || n <= 0) { toast.error(ar("Enter a valid amount")); return; }
    setAdding(true);
    const { error } = await (supabase as any).rpc("admin_add_addition", { _user_id: addFor.id, _amount: n, _kind: addKind, _note: addNote || null });
    setAdding(false);
    if (error) { toast.error(ar(error.message || "Failed")); return; }
    toast.success(ar(`Added $${n} ${addKind} for ${addFor.phone}`));
    setAddFor(null); setAddAmt(""); setAddNote("");
    refresh();
  };

  const adjust = (id: string, sign: 1 | -1, kind: "main" | "commission") => {
    const v = window.prompt(`${sign === 1 ? "إضافة إلى" : "خصم من"} ${kind === "main" ? "الرصيد الرئيسي" : "رصيد العمولات"} (USDT):`, "10");
    const n = parseFloat(v || "");
    if (!isNaN(n) && n > 0) {
      if (kind === "main") adjustBalance(id, sign * n);
      else adjustCommission(id, sign * n);
      toast.success(ar(`${sign === 1 ? "Added" : "Subtracted"} $${n} (${kind}) for ${id}`));
    }
  };

  return (
    <div className="space-y-5">
      <Dialog open={!!addFor} onOpenChange={(o) => !o && setAddFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{ar("Add bonus / salary")} — <bdi>{addFor?.phone}</bdi></DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(["bonus", "salary"] as const).map((k) => (
                <Button key={k} type="button" variant={addKind === k ? "default" : "outline"} onClick={() => setAddKind(k)}>
                  {ar(k === "bonus" ? "Bonus" : "Salary")}
                </Button>
              ))}
            </div>
            <Input type="number" min="0" step="0.01" placeholder={ar("Amount (USDT)")} value={addAmt} onChange={(e) => setAddAmt(e.target.value)} />
            <Input placeholder={ar("Note (optional)")} value={addNote} onChange={(e) => setAddNote(e.target.value)} />
          </div>
          <DialogFooter>
            <Button onClick={submitAddition} disabled={adding}>{ar(adding ? "Adding…" : "Add to balance")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-muted-foreground">{ar("User Management")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{ar("CRM, balance adjustments, tier & status control")}</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar("Search by ID or phone…")}
            className="w-64 rounded-lg bg-secondary/60 border border-border pl-9 pr-3 py-2 text-sm text-muted-foreground outline-none focus:border-primary" />
        </div>
      </header>

      <div className="rounded-2xl border border-border bg-secondary/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground bg-secondary/80">
              <tr>
                <th className="text-left py-3 px-4">{ar("Name")}</th>
                <th className="text-left py-3 px-4">{ar("Phone")}</th>
                <th className="text-left py-3 px-4">{ar("Main")}</th>
                <th className="text-left py-3 px-4">{ar("Commission")}</th>
                <th className="text-left py-3 px-4">{ar("Tier")}</th>
                <th className="text-left py-3 px-4">{ar("Upline")}</th>
                <th className="text-left py-3 px-4">{ar("Invites")}</th>
                <th className="text-left py-3 px-4">{ar("Active")}</th>
                <th className="text-left py-3 px-4">{ar("Joined")}</th>
                <th className="text-left py-3 px-4">{ar("Status")}</th>
                <th className="text-left py-3 px-4">{ar("Withdraw")}</th>
                <th className="text-right py-3 px-4">{ar("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {ar(filtered.map((u) => (
                <tr key={u.id} className="border-t border-border/60 hover:bg-secondary/30">
                  <td className="py-3 px-4 font-semibold text-muted-foreground"><bdi>{u.name}</bdi></td>
                  <td className="py-3 px-4 text-muted-foreground"><bdi>{u.phone}</bdi></td>
                  <td className="py-3 px-4 font-bold text-primary">${ar(u.mainBalance.toFixed(2))}</td>
                  <td className="py-3 px-4 font-bold text-primary">${ar(u.commissionBalance.toFixed(2))}</td>
                  <td className="py-3 px-4">
                    <select value={u.tier} onChange={(e) => { setUserTier(u.id, e.target.value as AdminTier); toast.success(ar(`Tier updated for ${u.id}`)); }}
                      className="bg-secondary border border-border rounded px-2 py-1 text-xs">
                      {ar(TIERS.map((t) => <option key={t.name} value={t.name}>{ar(t.name)}</option>))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground"><bdi>{u.uplineName}</bdi></td>
                  <td className="py-3 px-4 text-muted-foreground">{ar(u.totalInvites)}</td>
                  <td className="py-3 px-4 text-primary font-semibold">{ar(u.totalActive)}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{ar(u.joined)}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${u.status === "Active" ? "bg-primary/15 text-primary border-primary/30" : "bg-destructive/15 text-destructive border-destructive/30"}`}>{ar(u.status)}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold uppercase tracking-normal px-2 py-0.5 rounded border ${u.withdrawEnabled ? "bg-primary/15 text-primary border-primary/30" : "bg-secondary/15 text-muted-foreground border-border/30"}`}>{ar(u.withdrawEnabled ? "Enabled" : "Disabled")}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="ghost" onClick={() => setAddFor({ id: u.id, phone: u.phone })} title={ar("Add bonus / salary")} className="p-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90"><Gift size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, 1, "main")} title={ar("Add to main")} className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25"><Plus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, -1, "main")} title={ar("Subtract from main")} className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25"><Minus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, 1, "commission")} title={ar("Add to commission")} className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30"><Plus size={12} /></Button>
                      <Button variant="ghost" onClick={() => adjust(u.id, -1, "commission")} title={ar("Subtract from commission")} className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30"><Minus size={12} /></Button>
                      <Button variant="ghost" onClick={() => { toggleWithdraw(u.id); toast.success(ar(`Withdraw ${u.withdrawEnabled ? "disabled" : "enabled"} for ${u.phone}`)); }} title={ar(u.withdrawEnabled ? "Disable withdrawals" : "Enable withdrawals")}
                        className={`p-1.5 rounded ${u.withdrawEnabled ? "bg-secondary/15 text-muted-foreground hover:bg-secondary/25" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        {ar(u.withdrawEnabled ? <WalletMinimal size={12} /> : <Wallet size={12} />)}
                      </Button>
                      <Button variant="ghost" onClick={() => toggleGrant(u.id, u.phone)} title={ar(grants.has(u.id) ? "Remove $2 intern withdrawal" : "Activate $2 intern withdrawal")}
                        className={`p-1.5 rounded text-xs font-bold ${grants.has(u.id) ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        <BadgeCheck size={12} />$2
                      </Button>
                      <Button variant="ghost" onClick={() => toggleWalletGrant(u.id, u.phone)} title={ar(walletGrants.has(u.id) ? "Cancel address change" : "Allow address change")}
                        className={`p-1.5 rounded text-xs font-bold ${walletGrants.has(u.id) ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        <Wallet size={12} />Addr
                      </Button>
                      <Button variant="ghost" onClick={() => handleResetPassword(u.id, u.phone)} title={ar("Reset password")}
                        className="p-1.5 rounded bg-primary/15 text-primary hover:bg-primary/25">
                        <KeyRound size={12} />
                      </Button>
                      <Button variant="ghost" onClick={() => { toggleSuspend(u.id); toast.success(ar(`Status toggled for ${u.id}`)); }} title={ar("Suspend / Activate")}
                        className={`p-1.5 rounded ${u.status === "Active" ? "bg-destructive/15 text-destructive hover:bg-destructive/25" : "bg-primary/15 text-primary hover:bg-primary/25"}`}>
                        {ar(u.status === "Active" ? <Ban size={12} /> : <ShieldCheck size={12} />)}
                      </Button>
                    </div>
                  </td>
                </tr>
              )))}
              {ar(filtered.length === 0 && (
                <tr><td colSpan={12} className="py-12 text-center text-sm text-muted-foreground">{ar("No users found")}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
