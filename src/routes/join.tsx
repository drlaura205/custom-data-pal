import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, useApp, type Tier } from "@/context/AppContext";
import { toast } from "sonner";
import { MACHINES } from "@/lib/machines";
import { useRef, useState } from "react";

export const Route = createFileRoute("/join")({
  head: () => ({ meta: [
    { title: ar("Valnix | Industrial Equipment") },
    { name: "description", content: "Browse Valnix industrial machines, work duties, purchase prices and earnings." },
    { property: "og:title", content: ar("Valnix | Industrial Equipment") },
    { property: "og:description", content: "Browse Valnix industrial machines, work duties, purchase prices and earnings." },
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
  const [purchasing, setPurchasing] = useState<Tier | null>(null);
  const purchaseInFlight = useRef(false);
  if (!user) return null;

  const handleUpgrade = async (tier: Tier) => {
    if (user.machines.includes(tier) || tier === "Intern" || purchaseInFlight.current) return;
    purchaseInFlight.current = true;
    setPurchasing(tier);
    try {
      const r = await upgradeTier(tier);
      if (r.ok) toast.success(ar(`${MACHINES[tier].name} purchased!`));
      else toast.error(ar(r.msg || "Insufficient balance. Recharge first."));
    } catch {
      toast.error(ar("Could not complete the purchase. Please try again."));
    } finally {
      purchaseInFlight.current = false;
      setPurchasing(null);
    }
  };

  return (
    <div className="px-4 pt-5 pb-6 space-y-4">
      <h1 className="text-xl font-semibold text-foreground">{ar("Equipment")}</h1>
      {ar(TIERS.map((t) => {
        const active = t.name === "Intern" ? user.tier === "Intern" : user.machines.includes(t.name);
        const locked = !!t.locked || (t.name === "Intern" && user.tier !== "Intern");
        const m = MACHINES[t.name];
        const total = t.dailyIncome * t.durationDays;
        return (
          <article key={t.name} aria-label={ar(m.name)} className="overflow-hidden rounded-lg border border-border bg-card p-4 shadow-card">
              <div className="flex items-center gap-3">
                <div className="w-[38%] shrink-0">
                  <img src={m.image} alt={ar(m.name)} loading="lazy" width={816} height={816} className="aspect-square w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{ar("Level")}{ar(t.name)}</p>
                  <h2 className="mt-1 text-base font-semibold leading-snug text-foreground">{ar(m.name)}</h2>
                  <p className="mt-2 text-lg font-bold text-primary">{ar(t.price === 0 ? "Free" : `${t.price.toFixed(2)} USDT`)}</p>
                  {ar(active && <p className="mt-1 text-xs font-medium text-primary">{ar("Your machine")}</p>)}
                </div>
              </div>
            <dl className="mt-3 border-t border-border pt-1 text-sm">
              <Row k="Daily work" v={`${t.tasksPerDay} runs`} />
              <Row k="Daily earnings" v={`${t.dailyIncome.toFixed(2)} USDT`} />
              <Row k="Valid time" v={t.durationDays === 0 ? "No expiry" : `${t.durationDays} days`} />
              {t.durationDays > 0 && <Row k="Total return" v={`${total.toFixed(2)} USDT`} />}
            </dl>
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-xs font-semibold text-foreground">{ar("Work duties")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                {ar(m.duties.map((duty) => <li key={duty}>{ar(duty)}</li>))}
              </ul>
            </div>
            <Button
              onClick={() => handleUpgrade(t.name)}
              disabled={locked || active || purchasing !== null}
              aria-label={ar(active ? `${m.name} owned` : `Buy ${m.name}`)}
              aria-busy={purchasing === t.name}
              className="mt-4 h-auto min-h-12 w-full whitespace-normal rounded-lg px-3 py-3 text-sm font-semibold"
            >
              {ar(purchasing === t.name ? "Purchasing…" : active ? "Owned" : t.name === "Intern" && user.tier !== "Intern" ? "Not available" : locked ? "Locked" : t.price === 0 ? "Start work" : `Buy machine · ${t.price.toFixed(2)} USDT`)}
            </Button>
          </article>
        );
      }))}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="mt-2 grid grid-cols-2 items-start gap-2">
      <dt className="text-muted-foreground">{ar(k)}</dt>
      <dd className="text-right font-semibold text-foreground">{ar(v)}</dd>
    </div>
  );
}
