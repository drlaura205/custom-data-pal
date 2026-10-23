import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, useApp, type Tier } from "@/context/AppContext";
import { toast } from "sonner";
import { ChevronLeft } from "lucide-react";
import { MachineActivity } from "@/components/MachineActivity";
import { MACHINES } from "@/lib/machines";
import { isTaskDayOpen, taskDaysLabel } from "@/lib/withdrawWindow";
import { getDailyWorkLimit, getWorkReward, getCompletedDailyWork } from "@/lib/equipment";

export const Route = createFileRoute("/job")({
  head: () => ({ meta: [
    { title: ar("Valnix | Work") },
    { name: "description", content: ar("Valnix work: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Work") },
    { property: "og:description", content: ar("Valnix work: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><JobScreen /></MobileShell>
    </AuthGate>
  ),
});

const TABS = ["Available", "Completed"] as const;
type Tab = typeof TABS[number];
const RUN_DURATION = 15_000;

function JobScreen() {
  const { user } = useApp();
  if (!user) return null;
  return <Job key={user.id} />;
}

function Job() {
  const { user } = useApp();
  const [tab, setTab] = useState<Tab>("Available");
  const busy = useRef(false);
  const [running, setRunning] = useState<string | null>(null);
  const [today, setToday] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    const dayTimer = setInterval(() => setToday(new Date().toISOString().slice(0, 10)), 1000);
    return () => clearInterval(dayTimer);
  }, []);
  if (!user) return null;
  const owned: Tier[] = user.machines.length ? user.machines : user.tier === "Intern" ? ["Intern"] : [];
  const doneFor = (t: Tier) => t === "Intern"
    ? getCompletedDailyWork(user.lastTaskDate, user.tasksCompletedToday, today)
    : (user.runsToday[t] || 0);
  const totals = owned.reduce((acc, t) => {
    const info = TIERS.find((x) => x.name === t);
    if (!info) return acc;
    const limit = getDailyWorkLimit(info);
    const done = Math.min(limit, doneFor(t));
    return { done: acc.done + done, limit: acc.limit + limit };
  }, { done: 0, limit: 0 });

  return (
    <div className="pb-6">
      <div className="flex items-center justify-between bg-secondary/70 px-4 py-3.5">
        <Link to="/home" aria-label={ar("Back to home")} className="text-foreground/70"><ChevronLeft size={22} /></Link>
        <h1 className="text-lg font-bold text-foreground">{ar("Work")}</h1>
        <Link to="/account" className="text-base text-foreground">{ar("My")}</Link>
      </div>
      <p className="px-4 pt-4 text-xs text-muted-foreground">{ar(totals.done)} / {ar(totals.limit)} {ar("daily")}{ar("runs completed")}</p>
      <div className="mt-3 grid grid-cols-2 border-b border-border bg-secondary" role="tablist" aria-label={ar("Work status")}>
        {ar(TABS.map((t) => <Button variant="ghost" role="tab" aria-selected={tab === t} key={t}
          onClick={() => setTab(t)} className={`rounded-none border-b-2 py-5 text-sm font-semibold ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
          {ar(t)} · {ar(t === "Available" ? totals.limit - totals.done : totals.done)}
        </Button>))}
      </div>
      {owned.length === 0 && <p className="px-4 py-16 text-center text-sm text-muted-foreground">{ar("Buy a machine to start work.")}</p>}
      {owned.map((t) => (
        <MachineWork key={t} tier={t} done={doneFor(t)} tab={tab} busy={busy} running={running} setRunning={setRunning} />
      ))}
    </div>
  );
}

function MachineWork({ tier, done, tab, busy, running, setRunning }: {
  tier: Tier; done: number; tab: Tab;
  busy: React.MutableRefObject<boolean>; running: string | null; setRunning: (v: string | null) => void;
}) {
  const { completeTask } = useApp();
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; if (timer.current) clearInterval(timer.current); };
  }, []);
  const tierInfo = TIERS.find((x) => x.name === tier);
  if (!tierInfo) return null;
  const machine = MACHINES[tier];
  const workLimit = getDailyWorkLimit(tierInfo);
  const completedCount = Math.min(workLimit, done);
  const completedMessage = tier === "Intern" ? "Both daily Intern tasks are complete. Come back tomorrow." : "All three daily runs are complete. Come back tomorrow.";

  const startWork = (idx: number) => {
    if (busy.current || idx < completedCount) return;
    if (done >= workLimit) { toast.error(ar(completedMessage)); return; }
    if (!isTaskDayOpen(tier)) {
      toast.error(ar(`Work for ${machine.name} is only available ${taskDaysLabel(tier)}.`));
      return;
    }
    busy.current = true;
    const key = `${tier}:${idx}`;
    setRunning(key);
    setProgress(0);
    const started = Date.now();
    timer.current = setInterval(() => {
      const pct = Math.min(100, Math.floor((Date.now() - started) / RUN_DURATION * 100));
      setProgress(pct);
      if (pct < 100) return;
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      void (async () => {
        try {
          const result = await completeTask(getWorkReward(tierInfo, idx), tier);
          if (result.ok) toast.success(ar(result.msg));
          else toast.error(ar(result.msg || "Could not credit work"));
        } catch {
          toast.error(ar("Could not confirm credit. Refresh your account before trying again."));
        } finally {
          busy.current = false;
          setRunning(null);
          if (mounted.current) setProgress(0);
        }
      })();
    }, 1000);
  };
  const visible = Array.from({ length: workLimit }, (_, i) => i)
    .filter((i) => tab === "Completed" ? i < completedCount : i >= completedCount);

  return (
    <section className="border-b border-border" aria-label={ar(machine.name)}>
      <div className="flex items-center gap-3 px-4 py-4">
        <img src={machine.image} alt={ar(machine.name)} className="h-16 w-16 shrink-0 object-contain" />
        <div className="min-w-0">
          <p className="text-lg font-bold text-foreground">{ar(machine.name)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{ar(completedCount)} / {ar(workLimit)} {ar("daily")}{ar("runs completed")}</p>
        </div>
      </div>
      {visible.length === 0 ? <p className="px-4 pb-4 text-sm text-muted-foreground">
        {ar(tab === "Completed" ? "No completed work yet." : completedMessage)}
      </p> : <ul className="divide-y divide-border bg-background">
        {ar(visible.map((i) => {
          const credited = i < completedCount;
          const isRunning = running === `${tier}:${i}`;
          return <li key={i} className="px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{ar("Run")}{ar(i + 1)} · +${ar(getWorkReward(tierInfo, i).toFixed(2))}</p>
                <p className="mt-1 text-base font-semibold text-foreground">{ar(machine.duties[i % machine.duties.length])}</p>
              </div>
              {ar(credited ? <span className="shrink-0 text-sm font-semibold text-primary">{ar("Completed")}</span> :
                <Button onClick={() => startWork(i)} disabled={running !== null || i !== completedCount} className="shrink-0">
                  {ar(isRunning ? "Working" : "Work")}
                </Button>)}
            </div>
            {ar((isRunning || credited) && <MachineActivity machine={machine} progress={credited ? 100 : progress} credited={credited} />)}
          </li>;
        }))}
      </ul>}
    </section>
  );
}
