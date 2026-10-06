import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { useApp, TIERS } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { Users, Filter } from "@/components/PhotoIcons";

function effectiveDeposit(tier: string, deposits: number) {
  const d = Number(deposits) || 0;
  if (d > 0) return d;
  const t = TIERS.find((x) => x.name === tier);
  if (t && t.price > 0) return t.price;
  return 0;
}

export const Route = createFileRoute("/team")({
  head: () => ({ meta: [
    { title: "Valnix | Team Reports" },
    { name: "description", content: "Valnix team reports: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Team Reports" },
    { property: "og:description", content: "Valnix team reports: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><Team /></MobileShell>
    </AuthGate>
  ),
});

type Member = {
  user_id: string;
  phone: string;
  tier: string;
  level: "A" | "B" | "C";
  joined_at: string;
  deposits_total: number;
  task_rewards_total: number;
  commission_earned: number;
};

function maskPhone(p: string) {
  if (!p) return "";
  const clean = p.replace(/\D/g, "");
  if (clean.length < 4) return "***";
  return clean.slice(0, 3) + "****" + clean.slice(-3);
}

function Team() {
  const { user } = useApp();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"A" | "B" | "C">("A");
  const [activeOnly, setActiveOnly] = useState(false);

  function isActive(m: Member) {
    const deposit = effectiveDeposit(m.tier, m.deposits_total);
    return deposit > 0 || Number(m.task_rewards_total) > 0;
  }

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.rpc("get_my_downline");
      if (!error && data) setMembers(data as Member[]);
      setLoading(false);
    })();
  }, []);

  const grouped = useMemo(() => {
    const g: Record<"A" | "B" | "C", Member[]> = { A: [], B: [], C: [] };
    members.forEach((m) => g[m.level].push(m));
    return g;
  }, [members]);

  const totalTeamDeposits = useMemo(
    () => members.reduce((s, m) => s + effectiveDeposit(m.tier, m.deposits_total), 0),
    [members],
  );

  if (!user) return null;

  const levels = [
    { key: "A" as const, name: "Level A", commission: "5%" },
    { key: "B" as const, name: "Level B", commission: "3%" },
    { key: "C" as const, name: "Level C", commission: "1%" },
  ];

  return (
    <div>
      <div className="bg-hero-gradient px-5 pt-12 pb-10 text-primary-foreground rounded-b-[2rem]">
        <h1 className="text-2xl font-black">My Team</h1>
        <p className="text-sm text-primary-foreground/80">Build your downline, earn lifetime commissions</p>

        <div className="mt-5 rounded-2xl bg-card/15 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card/20">
              <Users size={22} />
            </span>
            <div>
              <p className="text-xs uppercase tracking-normal text-primary-foreground/70">Team Size</p>
              <p className="text-3xl font-black">{members.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 mt-5">
        <h2 className="mb-3 text-base font-bold">Level Breakdown</h2>
        <div className="grid grid-cols-3 gap-2">
          {levels.map((l) => {
            const levelMembers = grouped[l.key];
            const activeCount = levelMembers.filter(isActive).length;
            const earned = levelMembers.reduce((s, m) => s + Number(m.commission_earned || 0), 0);
            return (
              <Button variant="ghost"
                key={l.key}
                onClick={() => setTab(l.key)}
                className={`rounded-xl p-3 text-left shadow-card transition ${
                  tab === l.key ? "bg-primary-gradient text-primary-foreground" : "bg-card"
                }`}
              >
                <p className="text-[11px] opacity-80">{l.name}</p>
                <p className="text-2xl font-black">{activeOnly ? activeCount : levelMembers.length}</p>
                <p className="text-[10px] opacity-75">Comm {l.commission}</p>
                <p className="mt-1 text-[11px] font-bold">${earned.toFixed(2)}</p>
              </Button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-base font-bold">
            {levels.find((l) => l.key === tab)?.name} Members
          </h2>
          <Button variant="ghost"
            onClick={() => setActiveOnly((v) => !v)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeOnly
                ? "bg-primary-gradient text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Filter size={14} />
            {activeOnly ? "Active only" : "All members"}
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          (() => {
            const visible = grouped[tab].filter((m) => !activeOnly || isActive(m));
            if (visible.length === 0) {
              return (
                <div className="rounded-xl bg-card p-6 text-center shadow-card">
                  <p className="text-sm text-muted-foreground">
                    {activeOnly ? `No active ${tab}-level members.` : `No ${tab}-level members yet.`}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activeOnly ? "Active members have a product or work earnings." : "Share your invite code to grow your team."}
                  </p>
                </div>
              );
            }
            return (
              <div className="space-y-2">
                {visible.map((m) => (
              <div
                key={m.user_id}
                className="rounded-xl bg-card p-3 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">{maskPhone(m.phone)}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Joined {new Date(m.joined_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-gradient px-3 py-1 text-xs font-bold text-primary-foreground">
                    {m.tier}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-secondary px-1 py-1">
                    <p className="text-[9px] uppercase text-muted-foreground">Deposits</p>
                    <p className="text-[12px] font-bold">${effectiveDeposit(m.tier, m.deposits_total).toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-secondary px-1 py-1">
                    <p className="text-[9px] uppercase text-muted-foreground">Work</p>
                    <p className="text-[12px] font-bold">${Number(m.task_rewards_total).toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-primary-gradient px-1 py-1 text-primary-foreground">
                    <p className="text-[9px] uppercase opacity-90">You earned</p>
                    <p className="text-[12px] font-bold">${Number(m.commission_earned).toFixed(2)}</p>
                  </div>
                </div>
                </div>
              ))}
              </div>
            );
          })()
        )}

        <div className="mt-5 rounded-xl bg-card p-4 shadow-card text-center">
          <p className="text-xs text-muted-foreground">Total Team Deposits</p>
          <p className="mt-1 text-2xl font-black">${totalTeamDeposits.toFixed(2)}</p>
          <p className="text-[11px] text-muted-foreground">All deposits from A, B and C level members</p>
        </div>

        <div className="mt-4 rounded-xl bg-card p-4 shadow-card text-center">
          <p className="text-xs text-muted-foreground">Total Referral Rewards</p>
          <p className="mt-1 text-2xl font-black">${user.referralRewards.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
