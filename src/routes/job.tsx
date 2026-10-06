import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { ChevronLeft } from "lucide-react";
import { MACHINES } from "@/lib/machines";
import { isTaskDayOpen, taskDaysLabel } from "@/lib/withdrawWindow";

export const Route = createFileRoute("/job")({
  head: () => ({ meta: [
    { title: "Valnix | Work" },
    { name: "description", content: "Valnix work: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Work" },
    { property: "og:description", content: "Valnix work: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (
    <AuthGate>
      <MobileShell><Job /></MobileShell>
    </AuthGate>
  ),
});

type AppTask = {
  name: string;
  short: string;
  downloads: number;
  icon: React.ReactNode;
};

const ICON_BASE = "flex h-full w-full items-center justify-center text-2xl font-black";

const TASKS: AppTask[] = [
  {
    name: "AutoExpreso Móvil",
    short: "AutoExpreso Móvil",
    downloads: 5026,
    icon: (
      <div className={`${ICON_BASE} bg-card text-primary`}>
        <span className="font-display italic text-4xl">e</span>
      </div>
    ),
  },
  {
    name: "Control Center: Control Styl…",
    short: "Control Center: Control Styles",
    downloads: 4928,
    icon: (
      <div className={`${ICON_BASE} bg-gradient-to-br from-primary to-primary`}>
        <span className="h-7 w-7 rounded-full bg-card shadow-inner" />
      </div>
    ),
  },
  {
    name: "Direct Express® Mobile",
    short: "Direct Express® Mobile",
    downloads: 5092,
    icon: (
      <div className={`${ICON_BASE} bg-primary text-primary-foreground tracking-normal`}>
        DX
      </div>
    ),
  },
  {
    name: "iScanner - PDF Scanner App",
    short: "iScanner - PDF Scanner App",
    downloads: 74814,
    icon: <div className={`${ICON_BASE} bg-card text-foreground text-3xl`}>🖨</div>,
  },
  {
    name: "mewt - business QR 2x pro…",
    short: "mewt - business QR 2x profits",
    downloads: 5017,
    icon: (
      <div className={`${ICON_BASE} bg-foreground text-primary-foreground text-sm tracking-normal`}>
        SuperPe
      </div>
    ),
  },
  {
    name: "TikTok - Videos & Music",
    short: "TikTok",
    downloads: 88210,
    icon: <div className={`${ICON_BASE} bg-foreground text-primary-foreground text-3xl`}>♪</div>,
  },
  {
    name: "Instagram",
    short: "Instagram",
    downloads: 64203,
    icon: (
      <div className={`${ICON_BASE} bg-gradient-to-tr from-primary via-primary to-primary text-primary-foreground text-2xl`}>
        📷
      </div>
    ),
  },
  {
    name: "WhatsApp Messenger",
    short: "WhatsApp",
    downloads: 99231,
    icon: <div className={`${ICON_BASE} bg-primary text-primary-foreground text-3xl`}>💬</div>,
  },
  {
    name: "Spotify: Music & Podcasts",
    short: "Spotify",
    downloads: 41880,
    icon: <div className={`${ICON_BASE} bg-foreground text-primary text-3xl`}>♫</div>,
  },
  {
    name: "Shopee",
    short: "Shopee",
    downloads: 30221,
    icon: <div className={`${ICON_BASE} bg-primary text-primary-foreground text-2xl`}>🛍</div>,
  },
];

const TABS = ["Doing", "Audit", "Completed"] as const;
type Tab = typeof TABS[number];

function Job() {
  const { user, completeTask } = useApp();
  const [tab, setTab] = useState<Tab>("Doing");
  const [installing, setInstalling] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = user ? `job-state:${user.id}:${todayKey}` : "";

  const [completed, setCompleted] = useState<Set<number>>(() => {
    if (typeof window === "undefined" || !storageKey) return new Set();
    try {
      const raw = localStorage.getItem(storageKey);
      return new Set<number>(raw ? (JSON.parse(raw).completed ?? []) : []);
    } catch { return new Set(); }
  });
  const [audit, setAudit] = useState<Set<number>>(() => {
    if (typeof window === "undefined" || !storageKey) return new Set();
    try {
      const raw = localStorage.getItem(storageKey);
      return new Set<number>(raw ? (JSON.parse(raw).audit ?? []) : []);
    } catch { return new Set(); }
  });

  useEffect(() => {
    if (!storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify({
      completed: Array.from(completed),
      audit: Array.from(audit),
    }));
  }, [completed, audit, storageKey]);

  if (!user) return null;
  const tierInfo = TIERS.find((t) => t.name === user.tier)!;
  const dailyLimit = parseInt(String(tierInfo.tasksPerDay).match(/\d+/)?.[0] || "5", 10);


  const handleInstall = (idx: number) => {
    if (installing !== null) return;
    if (!isTaskDayOpen(user.tier)) {
      toast.error(`Work for ${user.tier} is only available ${taskDaysLabel(user.tier)}.`);
      return;
    }
    if (user.tier === "Intern") {
      const start = user.createdAt ? new Date(user.createdAt) : new Date();
      const end = new Date(start); end.setDate(end.getDate() + 2);
      if (Date.now() > end.getTime() + 24 * 60 * 60 * 1000) {
        toast.error("Intern trial expired. Upgrade to continue.");
        return;
      }
    } else {
      const doneToday = user.lastTaskDate === todayKey ? user.tasksCompletedToday : 0;
      if (doneToday >= dailyLimit) {
        toast.error("Daily work limit reached. Upgrade your plan to earn more.");
        return;
      }
    }
    setInstalling(idx);
    setProgress(0);
    // Fixed timings — identical for every task regardless of tier or index
    const DURATION = 60000; // machine runs ~1 minute
    const STEP = 1000;
    const started = Date.now();
    const timer = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - started) / DURATION) * 100));
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setInstalling(null);
        setProgress(0);
        (async () => {
          const r = await completeTask(tierInfo.rewardPerTask);
          if (r.ok) {
            setCompleted((s) => new Set(s).add(idx));
            toast.success(`+$${tierInfo.rewardPerTask.toFixed(2)} credited`);
          } else {
            toast.error(r.msg || "Could not credit work");
          }
        })();
      }
    }, STEP);
  };

  const listLimit = dailyLimit;
  const machine = MACHINES[user.tier];
  const visible = Array.from({ length: listLimit }, (_, i) => ({
    t: { name: machine.duties[i % machine.duties.length], short: `Run ${i + 1} · +$${tierInfo.rewardPerTask.toFixed(2)}`, downloads: 0, icon: <img src={machine.image} alt={machine.name} className="h-full w-full bg-card object-contain p-1" /> },
    i,
  }))
    .filter(({ i }) => {
      if (tab === "Doing") return !audit.has(i) && !completed.has(i);
      if (tab === "Audit") return audit.has(i);
      return completed.has(i);
    });

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="relative flex items-center justify-between bg-secondary/70 px-4 py-3.5">
        <ChevronLeft size={22} className="text-foreground/70" />
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-bold text-foreground">
          Work
        </h1>
        <Link to="/account" className="text-base text-foreground">My</Link>
      </div>

      {/* Machine */}
      <div className="m-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <img src={machine.image} alt={machine.name} className="h-20 w-20 object-contain" />
          <div>
            <p className="text-xs text-muted-foreground">Your machine · Level {user.tier}</p>
            <p className="text-lg font-black text-foreground">{machine.name}</p>
          </div>
        </div>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">Duties</p>
        <ul className="mt-1 list-disc pl-5 text-sm text-foreground">
          {machine.duties.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 bg-secondary">
        {TABS.map((t) => {
          const active = tab === t;
          return (
            <Button variant="ghost"
              key={t}
              onClick={() => setTab(t)}
              className="relative py-3.5 text-base font-semibold"
            >
              <span className={active ? "text-foreground font-bold" : "text-muted-foreground"}>
                {t}
              </span>
              {active && (
                <span className="absolute bottom-2 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-secondary" />
              )}
            </Button>
          );
        })}
      </div>

      {/* List */}
      <div className="bg-gradient-to-b from-secondary via-card to-secondary min-h-[60vh]">
        {visible.length === 0 ? (
          <p className="py-20 text-center text-sm text-muted-foreground">No more data</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {visible.map(({ t, i }) => (
              <li key={i} className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl shadow-sm">
                    {t.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-base font-semibold text-foreground">
                      {t.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {machine.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{t.short}</p>
                  </div>
                  {installing !== i && (
                    <Button variant="ghost"
                      onClick={() => tab === "Doing" && handleInstall(i)}
                      disabled={tab !== "Doing"}
                      className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow active:scale-95 disabled:opacity-70"
                    >
                      {tab === "Completed"
                        ? "Done"
                        : tab === "Audit"
                        ? "Auditing"
                        : "Work"}
                    </Button>
                  )}
                </div>
                {installing === i && (
                  <div className="mt-3">
                    <p className="text-center text-sm font-semibold text-primary">Performing: {t.name}…</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-secondary transition-all duration-1000 ease-linear"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-muted-foreground">{progress}%</span>
                    </div>
                  </div>
                )}
              </li>
            ))}
            <li className="py-6 text-center text-sm text-muted-foreground">No more data</li>
          </ul>
        )}
      </div>
    </div>
  );
}
