import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, useApp, type Tier } from "@/context/AppContext";
import { toast } from "sonner";
import { MACHINES } from "@/lib/machines";

export const Route = createFileRoute("/join")({
  head: () => ({ meta: [
    { title: "Valnix | Membership Packages" },
    { name: "description", content: "Valnix membership packages: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Membership Packages" },
    { property: "og:description", content: "Valnix membership packages: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><Join /></MobileShell>
    </AuthGate>
  ),
});

function Join() {
  const { user, upgradeTier } = useApp();
  if (!user) return null;

  const handleUpgrade = async (tier: Tier) => {
    if (tier === user.tier) return;
    const r = await upgradeTier(tier);
    if (r.ok) toast.success(`Upgraded to ${tier}!`);
    else toast.error(r.msg || "Insufficient balance. Recharge first.");
  };

  return (
    <div className="px-4 pt-5 pb-6 space-y-7">
      {TIERS.map((t) => {
        const active = user.tier === t.name;
        const locked = !!t.locked;
        const m = MACHINES[t.name];
        const total = t.dailyIncome * t.durationDays;
        return (
          <div key={t.name} className="relative pb-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-foreground to-primary p-4 shadow-card text-primary-foreground">
              <div className="flex gap-3">
                <div className="flex w-[42%] flex-col items-center">
                  <span className="rounded-full bg-accent px-3 py-0.5 text-[11px] font-black">Level {t.name}</span>
                  <div className="mt-2 flex aspect-square w-full items-center justify-center rounded-2xl bg-card/95 p-2">
                    <img src={m.image} alt={m.name} loading="lazy" width={816} height={816} className="h-full w-full object-contain" />
                  </div>
                </div>
                <div className="flex-1 text-sm">
                  <div className="flex items-start justify-between gap-2 border-b border-primary-foreground/20 pb-2">
                    <p className="font-bold leading-tight text-accent">{m.name}</p>
                    <div className="text-right">
                      <p className="font-black leading-tight">{total.toFixed(0)} USDT</p>
                      <p className="text-[10px] text-primary-foreground/70">Total return</p>
                    </div>
                  </div>
                  <Row k="Daily work" v={t.tasksPerDay} />
                  <Row k="Daily earnings" v={`${t.dailyIncome.toFixed(2)} USDT`} />
                  <Row k="Valid time" v={`${t.durationDays} Days`} />
                  {active && <p className="mt-1 text-right text-xs font-bold text-accent">Your machine</p>}
                </div>
              </div>
            </div>
            <Button
              onClick={() => !locked && !active && handleUpgrade(t.name)}
              disabled={locked || active}
              className="absolute bottom-0 left-4 right-4 h-12 rounded-full bg-gradient-to-r from-accent to-secondary text-base font-semibold text-foreground shadow-md disabled:opacity-80"
            >
              {active ? "Running" : locked ? "Locked" : t.price === 0 ? "Free trial" : `${t.price} USDT Open now`}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="mt-2 flex justify-between">
      <span className="text-primary-foreground/70">{k}</span>
      <span className="font-bold">{v}</span>
    </div>
  );
}
