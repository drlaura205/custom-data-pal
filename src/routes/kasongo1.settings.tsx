import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { AdminGate } from "@/components/AdminLayout";
import { useAdmin } from "@/context/AdminContext";
import { toast } from "sonner";
import { TIERS } from "@/lib/equipment";

export const Route = createFileRoute("/kasongo1/settings")({
  head: () => ({ meta: [
    { title: "Valnix | System Settings" },
    { name: "description", content: "Valnix system settings: manage your employee platform." },
    { property: "og:title", content: "Valnix | System Settings" },
    { property: "og:description", content: "Valnix system settings: manage your employee platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AdminGate><SettingsPage /></AdminGate>),
});

function SettingsPage() {
  const { settings, updateSettings } = useAdmin();
  const [s, setS] = useState(settings);
  const [busy, setBusy] = useState(false);

  // sync local state when settings load from Cloud
  useEffect(() => { setS(settings); }, [settings]);

  const save = async () => {
    setBusy(true);
    try { await updateSettings(s); toast.success("Settings saved"); }
    catch (e: any) { toast.error(e?.message || "Failed to save"); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <header>
        <h1 className="text-2xl font-bold text-muted-foreground">System Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Global rates, wallet & withdrawal configuration</p>
      </header>

      <section className="rounded-2xl border border-border bg-secondary/60 p-6">
        <h2 className="text-sm font-bold text-muted-foreground mb-4">Per-run Base Rates (USDT)</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TIERS.map(({ name: t }) => (
            <div key={t}>
              <label className="block text-xs uppercase tracking-normal text-muted-foreground mb-1.5">{t}</label>
              <input type="number" step="0.1" value={s.dailyRates[t]}
                onChange={(e) => setS({ ...s, dailyRates: { ...s.dailyRates, [t]: parseFloat(e.target.value) || 0 } })}
                className="w-full rounded-lg bg-secondary/60 border border-border px-3 py-2 text-sm text-muted-foreground outline-none focus:border-primary" />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-secondary/60 p-6">
        <h2 className="text-sm font-bold text-muted-foreground mb-4">Wallet Settings</h2>
        <label className="block text-xs uppercase tracking-normal text-muted-foreground mb-1.5">Company TRC-20 Address (shown on Recharge page)</label>
        <input value={s.walletAddress} onChange={(e) => setS({ ...s, walletAddress: e.target.value })}
          className="w-full rounded-lg bg-secondary/60 border border-border px-3 py-2 text-sm font-mono text-muted-foreground outline-none focus:border-primary" />
      </section>

      <section className="rounded-2xl border border-border bg-secondary/60 p-6">
        <h2 className="text-sm font-bold text-muted-foreground mb-4">Withdrawal Limits</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-normal text-muted-foreground mb-1.5">Minimum Withdrawal (USDT)</label>
            <input type="number" step="0.1" min="0" value={s.minWithdrawal}
              onChange={(e) => setS({ ...s, minWithdrawal: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-lg bg-secondary/60 border border-border px-3 py-2 text-sm text-muted-foreground outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-normal text-muted-foreground mb-1.5">Withdrawal Fee Rate (e.g. 0.08 = 8%)</label>
            <input type="number" step="0.01" min="0" max="1" value={s.feeRate}
              onChange={(e) => setS({ ...s, feeRate: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-lg bg-secondary/60 border border-border px-3 py-2 text-sm text-muted-foreground outline-none focus:border-primary" />
          </div>
        </div>
      </section>

      <Button variant="ghost" disabled={busy} onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg active:scale-[0.98] disabled:opacity-50">
        <Save size={14} /> {busy ? "Saving…" : "Save Changes"}
      </Button>
    </div>
  );
}
