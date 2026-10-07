import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { ChevronLeft } from "lucide-react";
import { MachineActivity } from "@/components/MachineActivity";
import { MACHINES } from "@/lib/machines";
import { isTaskDayOpen, taskDaysLabel } from "@/lib/withdrawWindow";
import { getDailyWorkLimit, getWorkReward, isInternTrialExpired } from "@/lib/equipment";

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
const RUN_DURATION = 60_000;

function JobScreen() {
  const { user } = useApp();
  if (!user) return null;
  return <Job key={user.id} />;
}

function Job() {
  const { user, completeTask } = useApp();
  const [tab, setTab] = useState<Tab>("Available");
  const [running, setRunning] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);
  const [today, setToday] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    mounted.current = true;
    const dayTimer = setInterval(() => setToday(new Date().toISOString().slice(0, 10)), 1000);
    return () => {
      mounted.current = false;
      clearInterval(dayTimer);
      if (timer.current) clearInterval(timer.current);
    };
  }, []);
  if (!user) return null;
  const tierInfo = TIERS.find((tier) => tier.name === user.tier);
  if (!tierInfo) return null;
  const machine = MACHINES[user.tier];
  const workLimit = getDailyWorkLimit(tierInfo);
  const doneToday = user.tier === "Intern" ? Math.max(0, Number(user.taskCount) || 0) : user.lastTaskDate === today ? Math.max(0, Number(user.tasksCompletedToday) || 0) : 0;
  const completedCount = Math.min(workLimit, doneToday);
  const completedMessage = user.tier === "Intern" ? "Both Intern tasks are complete. Upgrade to continue." : "All three daily runs are complete. Come back tomorrow.";

  const startWork = (idx: number) => {
    if (busy.current || idx < completedCount) return;
    if (doneToday >= workLimit) {
      toast.error(ar(completedMessage));
      return;
    }
    if (!isTaskDayOpen(user.tier)) {
      toast.error(ar(`Work for ${user.tier} is only available ${taskDaysLabel(user.tier)}.`));
      return;
    }
    if (user.tier === "Intern" && isInternTrialExpired(user.createdAt)) {
      toast.error(ar("Intern trial expired. Upgrade to continue."));
      return;
    }
    busy.current = true;
    setRunning(idx);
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
          const result = await completeTask(getWorkReward(tierInfo, idx));
          if (result.ok) toast.success(ar(result.msg));
          else toast.error(ar(result.msg || "Could not credit work"));
        } catch {
          toast.error(ar("Could not confirm credit. Refresh your account before trying again."));
        } finally {
          busy.current = false;
          if (mounted.current) { setRunning(null); setProgress(0); }
        }
      })();
    }, 1000);
  };
  // Sequential duties ensure the account counter remains authoritative across devices and refreshes.
  const visible = Array.from({ length: workLimit }, (_, i) => i)
    .filter((i) => tab === "Completed" ? i < completedCount : i >= completedCount);

  return (
    <div className="pb-6">
      <div className="flex items-center justify-between bg-secondary/70 px-4 py-3.5">
        <Link to="/home" aria-label={ar("Back to home")} className="text-foreground/70"><ChevronLeft size={22} /></Link>
        <h1 className="text-lg font-bold text-foreground">{ar("Work")}</h1>
        <Link to="/account" className="text-base text-foreground">{ar("My")}</Link>
      </div>
      <div className="px-4 py-5">
        <div className="flex items-center gap-3">
          <img src={machine.image} alt={ar(machine.name)} className="h-20 w-20 shrink-0 object-contain" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{ar("Your machine · Level")}{ar(user.tier)}</p>
            <p className="text-lg font-bold text-foreground">{ar(machine.name)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{ar(completedCount)} / {ar(workLimit)} {ar(user.tier === "Intern" ? "trial" : "daily")}{ar("runs completed")}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-b border-border bg-secondary" role="tablist" aria-label={ar("Work status")}>
        {ar(TABS.map((t) => <Button variant="ghost" role="tab" aria-selected={tab === t} key={t}
          onClick={() => setTab(t)} className={`rounded-none border-b-2 py-5 text-sm font-semibold ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
          {ar(t)} · {ar(t === "Available" ? workLimit - completedCount : completedCount)}
        </Button>))}
      </div>
      <div className="min-h-80 bg-background" role="tabpanel" aria-label={ar(tab)}>
        {ar(visible.length === 0 ? <p className="px-4 py-16 text-center text-sm text-muted-foreground">
          {ar(tab === "Completed" ? "No completed work yet." : completedMessage)}
        </p> : <ul className="divide-y divide-border">
          {ar(visible.map((i) => {
            const credited = i < completedCount;
            return <li key={i} className="px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{ar("Run")}{ar(i + 1)} · +${ar(getWorkReward(tierInfo, i).toFixed(2))}</p>
                  <p className="mt-1 text-base font-semibold text-foreground">{ar(machine.duties[i % machine.duties.length])}</p>
                </div>
                {ar(credited ? <span className="shrink-0 text-sm font-semibold text-primary">{ar("Completed")}</span> :
                  <Button onClick={() => startWork(i)} disabled={running !== null || i !== completedCount} className="shrink-0">
                    {ar(running === i ? "Working" : "Work")}
                  </Button>)}
              </div>
              {ar((running === i || credited) && <MachineActivity machine={machine} progress={credited ? 100 : progress} credited={credited} />)}
            </li>;
          }))}
        </ul>)}
      </div>
    </div>
  );
}
