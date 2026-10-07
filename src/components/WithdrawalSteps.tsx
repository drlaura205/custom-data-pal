import { ar } from "@/lib/arabic";
import { Check, Clock, Loader2, Wallet, XCircle } from "@/components/PhotoIcons";

export type WStatus = "Pending" | "Processing" | "Paid" | "Rejected";

export function normalizeWithdrawStatus(s: string): WStatus {
  if (s === "Approved" || s === "Paid" || s === "Completed") return "Paid";
  if (s === "Processing" || s === "InReview" || s === "Reviewing") return "Processing";
  if (s === "Rejected" || s === "Failed" || s === "Cancelled") return "Rejected";
  return "Pending";
}

const STEPS: { key: WStatus; label: string }[] = [
  { key: "Pending", label: "Pending" },
  { key: "Processing", label: "Processing" },
  { key: "Paid", label: "Paid" },
];

export function WithdrawalSteps({
  status,
  compact = false,
}: {
  status: WStatus;
  compact?: boolean;
}) {
  if (status === "Rejected") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-primary">
        <Check size={16} />
        <span className="text-sm font-semibold">{ar("Refund")}</span>
      </div>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className={`flex items-center ${compact ? "gap-1" : "gap-2"} w-full`}>
      {ar(STEPS.map((step, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;
        const Icon = done ? Check : active ? (i === 1 ? Loader2 : i === 2 ? Wallet : Clock) : Clock;
        return (
          <div key={step.key} className="flex flex-1 items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex ${compact ? "h-6 w-6" : "h-8 w-8"} items-center justify-center rounded-full transition-all
                  ${done ? "bg-primary text-primary-foreground" : active ? "bg-primary text-primary-foreground shadow-md scale-110" : "bg-secondary text-muted-foreground"}
                `}
              >
                <Icon size={compact ? 12 : 14} className={active && i === 1 ? "animate-spin" : ""} />
              </div>
              <span
                className={`mt-1 ${compact ? "text-[10px]" : "text-[11px]"} font-semibold whitespace-nowrap
                  ${done ? "text-primary" : active ? "text-primary" : "text-muted-foreground"}
                `}
              >
                {ar(step.label)}
              </span>
            </div>
            {ar(i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-1 -mt-4 rounded ${i < activeIdx ? "bg-primary" : "bg-secondary"}`}
              />
            ))}
          </div>
        );
      }))}
    </div>
  );
}
