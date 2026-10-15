import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { useApp, TIERS } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { Users, Filter } from "@/components/PhotoIcons";
import { groupTeamMembers, type TeamRow, type TeamMember } from "@/lib/team-report";

function effectiveDeposit(tier: string, deposits: number) {
  const d = Number(deposits) || 0;
  if (d > 0) return d;
  const t = TIERS.find((x) => x.name === tier);
  if (t && t.price > 0) return t.price;
  return 0;
}

export const Route = createFileRoute("/team")({
  head: () => ({ meta: [
    { title: ar("Valnix | Team Reports") },
    { name: "description", content: ar("Valnix team reports: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Team Reports") },
    { property: "og:description", content: ar("Valnix team reports: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><Team /></MobileShell>
    </AuthGate>
  ),
});

function maskPhone(p: string) {
  if (!p) return "";
  const clean = p.replace(/\D/g, "");
  if (clean.length < 4) return "***";
  return clean.slice(0, 3) + "****" + clean.slice(-3);
}

function Team() {
  const { user } = useApp();
  const [members, setMembers] = useState<TeamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState<"A" | "B" | "C">("A");
  const [activeOnly, setActiveOnly] = useState(false);

  function isActive(m: TeamMember) {
    const deposit = effectiveDeposit(m.tier, m.deposits_total);
    return deposit > 0 || Number(m.task_rewards_total) > 0;
  }

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data, error } = await supabase.rpc("get_my_team_report");
      if (error) throw error;
      setMembers(data ?? []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { void loadMembers(); }, [loadMembers]);

  const grouped = useMemo(() => groupTeamMembers(members), [members]);

  const totalTeamDeposits = useMemo(
    () => members.reduce((s, m) => s + effectiveDeposit(m.tier, m.deposits_total), 0),
    [members],
  );

  if (!user) return null;

  const levels = [
    { key: "A" as const, name: "Level A", commission: "9%" },
    { key: "B" as const, name: "Level B", commission: "3%" },
    { key: "C" as const, name: "Level C", commission: "1%" },
  ];

  return (
    <div className="team-report pb-6">
      <div className="bg-hero-gradient px-5 pt-12 pb-8 text-primary-foreground">
        <h1 className="text-2xl font-black">{ar("My Team")}</h1>
        <p className="text-sm text-primary-foreground/80">{ar("Build your downline, earn lifetime commissions")}</p>

        <div className="mt-5 border-t border-primary-foreground/25 pt-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card/20">
              <Users size={22} />
            </span>
            <div>
              <p className="text-xs uppercase tracking-normal text-primary-foreground/70">{ar("Team Size")}</p>
              <p className="text-3xl font-black">{ar(members.length)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 mt-5">
        <h2 className="mb-3 text-base font-bold">{ar("Level Breakdown")}</h2>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={ar("Team levels")}>
          {ar(levels.map((l) => {
            const levelMembers = grouped[l.key];
            const activeCount = levelMembers.filter(isActive).length;
            const earned = levelMembers.reduce((s, m) => s + Number(m.commission_earned || 0), 0);
            return (
              <Button variant="ghost"
                key={l.key}
                onClick={() => setTab(l.key)}
                aria-pressed={tab === l.key}
                className={`h-auto min-h-36 min-w-0 flex-col items-start gap-1 whitespace-normal rounded-lg border p-3 text-left shadow-card transition ${
                  tab === l.key ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground" : "border-border bg-card text-card-foreground hover:bg-secondary"
                }`}
              >
                <p className="text-[11px] opacity-80">{ar(l.name)}</p>
                <p className="text-2xl font-black">{ar(activeOnly ? activeCount : levelMembers.length)}</p>
                <p className="text-[10px] opacity-75">{ar("Comm")}{ar(l.commission)}</p>
                <p className="mt-1 text-[11px] font-bold">${ar(earned.toFixed(2))}</p>
              </Button>
            );
          }))}
        </div>

        <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">
            {ar(levels.find((l) => l.key === tab)?.name)}{ar("Members")}</h2>
          <Button variant="ghost"
            onClick={() => setActiveOnly((v) => !v)}
            className={`flex h-auto min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeOnly
                ? "bg-primary-gradient text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Filter size={14} />
            {ar(activeOnly ? "Active only" : "All members")}
          </Button>
        </div>

        {loadError ? (
          <div role="alert" className="flex items-center justify-between gap-3 border-t border-border py-4">
            <p className="text-sm text-muted-foreground">{ar("Could not load team reports.")}</p>
            <Button variant="outline" onClick={() => void loadMembers()}>{ar("Try again")}</Button>
          </div>
        ) : ar(loading ? (
          <p className="text-sm text-muted-foreground">{ar("Loading…")}</p>
        ) : (
          (() => {
            const visible = grouped[tab].filter((m) => !activeOnly || isActive(m));
            if (visible.length === 0) {
              return (
                <div className="rounded-xl bg-card p-6 text-center shadow-card">
                  <p className="text-sm text-muted-foreground">
                    {ar(activeOnly ? `No active ${tab}-level members.` : `No ${tab}-level members yet.`)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ar(activeOnly ? "Active members have a product or work earnings." : "Share your invite code to grow your team.")}
                  </p>
                </div>
              );
            }
            return (
              <div className="space-y-2">
                {ar(visible.map((m) => (
              <div
                key={m.id}
                className="rounded-xl bg-card p-3 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">{ar(maskPhone(m.phone))}</p>
                    <p className="text-[11px] text-muted-foreground">{ar("Joined")}{ar(new Date(m.created_at).toLocaleDateString())}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-gradient px-3 py-1 text-xs font-bold text-primary-foreground">
                    {ar(m.tier)}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-secondary px-1 py-1">
                    <p className="text-[9px] uppercase text-muted-foreground">{ar("Deposits")}</p>
                    <p className="text-[12px] font-bold">${ar(effectiveDeposit(m.tier, m.deposits_total).toFixed(2))}</p>
                  </div>
                  <div className="rounded-lg bg-secondary px-1 py-1">
                    <p className="text-[9px] uppercase text-muted-foreground">{ar("Work")}</p>
                    <p className="text-[12px] font-bold">${ar(Number(m.task_rewards_total).toFixed(2))}</p>
                  </div>
                  <div className="rounded-lg bg-primary-gradient px-1 py-1 text-primary-foreground">
                    <p className="text-[9px] uppercase opacity-90">{ar("You earned")}</p>
                    <p className="text-[12px] font-bold">${ar(Number(m.commission_earned).toFixed(2))}</p>
                  </div>
                </div>
                </div>
              )))}
              </div>
            );
          })()
        ))}

        <div className="mt-5 border-t border-border py-4 text-center">
          <p className="text-xs text-muted-foreground">{ar("Total Team Deposits")}</p>
          <p className="mt-1 text-2xl font-black">${ar(totalTeamDeposits.toFixed(2))}</p>
          <p className="text-[11px] text-muted-foreground">{ar("All deposits from A, B and C level members")}</p>
        </div>

        <div className="mt-4 border-t border-border py-4 text-center">
          <p className="text-xs text-muted-foreground">{ar("Total Referral Rewards")}</p>
          <p className="mt-1 text-2xl font-black">${ar(user.referralRewards.toFixed(2))}</p>
        </div>
      </div>
    </div>
  );
}
