// Withdrawal window: every day, 09:00–20:00 UK time (Europe/London)

export const MIN_WITHDRAWAL = 5;
// Members among the first 4 registrations through an invite link may withdraw from $2,
// but only while they are still Interns — once someone upgrades to any machine (C1–C8),
// the standard minimum applies.
export const EARLY_MIN_WITHDRAWAL = 2;
export const EARLY_MIN_INVITEE_COUNT = 4;

// Pure rule so UI and the server function cannot disagree.
export function minWithdrawalFor(tier: string, inviteePosition: number): number {
  if (tier !== "Intern") return MIN_WITHDRAWAL;
  return inviteePosition <= EARLY_MIN_INVITEE_COUNT ? EARLY_MIN_WITHDRAWAL : MIN_WITHDRAWAL;
}
export const WITHDRAWAL_FEE_RATE = 0.08;

// Quick-select amounts shown on the withdrawal page, low to high.
export const WITHDRAWAL_PRESETS = [
  MIN_WITHDRAWAL, 10, 20, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000,
  3000, 5000, 10000, 20000, 30000, 50000,
];

export function getUkParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10);
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
  return { weekday, hour, minute };
}

export function isWithdrawWindowOpen(date = new Date()) {
  const { hour } = getUkParts(date);
  // Withdrawals: every day
  return hour >= 9 && hour < 20;
}

// Task availability days by tier (UK time)
export function isTaskDayOpen(tier: string, date = new Date()) {
  const { weekday } = getUkParts(date);
  if (tier === "Intern") return true; // anytime during the trial
  if (tier === "C1" || tier === "C2") {
    // Monday–Friday
    return weekday !== "Sat" && weekday !== "Sun";
  }
  if (tier === "C3") {
    // Monday–Saturday
    return weekday !== "Sun";
  }
  if (["C4", "C5", "C6", "C7", "C8"].includes(tier)) return weekday !== "Sun";
  return true;
}

export function taskDaysLabel(tier: string) {
  if (tier === "C1" || tier === "C2") return "Monday–Friday";
  if (tier === "C3") return "Monday–Saturday";
  return "Monday–Saturday";
}

export function ukClockLabel(date = new Date()) {
  const { weekday, hour, minute } = getUkParts(date);
  return `${weekday} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} UK`;
}

export function calcWithdrawal(amount: number) {
  const fee = +(amount * WITHDRAWAL_FEE_RATE).toFixed(2);
  const net = +(amount - fee).toFixed(2);
  return { fee, net };
}
