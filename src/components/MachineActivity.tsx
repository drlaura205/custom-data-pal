import { ar } from "@/lib/arabic";
import { CheckCircle2, Cog, LoaderCircle } from "lucide-react";
import type { Machine } from "@/lib/machines";

export function MachineActivity({ machine, progress, credited = false }: {
  machine: Machine; progress: number; credited?: boolean;
}) {
  const stage = credited ? "Credited" : progress < 10 ? "Work received" : progress < 22
    ? "Contacting server" : progress < 35 ? "Approving" : progress < 100 ? "Working" : "Confirming credit";
  return (
    <div className="mt-3 border-t border-border pt-3">
      <div className="flex min-h-28 items-center gap-4 overflow-hidden bg-secondary/50 px-3 py-2 rounded-lg">
        <div className="relative flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden" aria-hidden="true">
          <img src={machine.image} alt={ar("")} className={`h-20 w-24 object-contain ${credited ? "" : "machine-operating"}`} />
          {ar(!credited && <Cog className="machine-gear absolute bottom-0 right-0 h-6 w-6 text-accent" />)}
          <span className={`absolute bottom-0 left-0 h-1 w-20 bg-accent/40 ${credited ? "" : "machine-conveyor"}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-primary" role="status" aria-live="polite">
            {ar(credited ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <LoaderCircle className="machine-gear h-4 w-4 shrink-0" />)}
            <p className="text-sm font-semibold">{ar(stage)}</p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{ar(credited ? "Work completed" : "Doing work")}</p>
          <progress aria-label={ar("Machine work progress")} max={100} value={progress} className="machine-progress mt-3 block h-1.5 w-full overflow-hidden rounded-full" />
          <p className="mt-1 text-xs text-muted-foreground">{ar(progress)}%</p>
        </div>
      </div>
    </div>
  );
}