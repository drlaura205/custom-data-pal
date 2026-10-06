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
    <div className="px-4 pt-5 pb-6 space-y-4">
      {TIERS.map((t) => {
        const active = user.tier === t.name;
        const locked = !!t.locked;
        return (
          <div
            key={t.name}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary via-card to-secondary p-5 shadow-card border border-border/70 min-h-[170px]"
          >
            <div className="pointer-events-none absolute inset-0 opacity-40 bg-secondary" />

            {active && (
              <span className="absolute right-4 top-3 text-xs font-bold text-primary">
                Your identity
              </span>
            )}
            {locked && !active && (
              <span className="absolute right-4 top-3 rounded-full bg-secondary/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-normal text-primary-foreground">
                Coming soon
              </span>
            )}

            <div className="relative flex gap-4">
              <div className="flex w-24 flex-col items-center text-center">
                <span className="text-4xl drop-shadow">{MACHINES[t.name].emoji}</span>
                <p className="mt-1 text-sm font-black leading-tight text-foreground">{MACHINES[t.name].name}</p>
                <p className="text-[10px] font-bold text-muted-foreground">Level {t.name}</p>
                {t.name === "Intern" && (
                  <p className="text-[10px] font-bold text-primary">FREE</p>
                )}
              </div>
              <div className="flex-1 text-sm">
                <p className="text-foreground">Daily income</p>
                <p className="text-lg font-black text-foreground">USDT {t.dailyIncome.toFixed(2)}</p>
                <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-xs text-foreground">
                  <p>Daily work: <span className="font-bold text-foreground">{t.tasksPerDay}</span></p>
                  <p>Per task: <span className="font-bold text-foreground">${t.rewardPerTask.toFixed(2)}</span></p>
                  <p className="col-span-2">Duration: <span className="font-bold text-foreground">{t.durationDays} days</span></p>
                </div>
              </div>
            </div>

            <div className="relative mt-3 flex items-end justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-normal text-muted-foreground">Deposit</p>
                <p className="text-3xl font-black text-foreground">${t.price}</p>
              </div>
              {!active && (
                <Button variant="ghost"
                  onClick={() => !locked && handleUpgrade(t.name)}
                  disabled={locked}
                  className={`rounded-full px-8 py-2.5 text-sm font-bold text-primary-foreground shadow-md active:scale-95 ${
                    locked
                      ? "bg-secondary cursor-not-allowed opacity-70"
                      : "bg-gradient-to-r from-primary to-primary"
                  }`}
                >
                  {locked ? "Locked" : "Buy machine"}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
