export type Tier = "Intern" | "C1" | "C2" | "C3" | "C4" | "C5" | "C6" | "C7" | "C8";
export const DAILY_WORK_LIMIT = 3;

export interface TierInfo {
  name: Tier;
  price: number;
  tasksPerDay: string;
  rewardPerTask: number;
  dailyIncome: number;
  durationDays: number;
  color: string;
  locked?: boolean;
}

const LOCKED_TIERS: Tier[] = ["C4", "C5", "C6", "C7", "C8"];

const paidSchedule: [Tier, number, number][] = [
  ["C1", 20, 0.8], ["C2", 45, 1.8], ["C3", 70, 2.8], ["C4", 110, 4.4],
  ["C5", 250, 10], ["C6", 500, 20], ["C7", 1000, 40], ["C8", 2000, 80],
];

export const TIERS: TierInfo[] = [
  { name: "Intern", price: 0, tasksPerDay: "2", rewardPerTask: 1, dailyIncome: 2, durationDays: 1, color: "from-primary to-primary" },
  ...paidSchedule.map(([name, price, dailyIncome]) => ({
    name, price, dailyIncome, tasksPerDay: "3", rewardPerTask: dailyIncome / DAILY_WORK_LIMIT,
    durationDays: 250, color: "from-primary to-primary",
    // V4–V8 are currently closed for purchase.
    locked: LOCKED_TIERS.includes(name),
  })),
];

export function getDailyWorkLimit(tier: TierInfo): number {
  return Number(tier.tasksPerDay);
}

export function isInternTrialExpired(createdAt: string, now = Date.now()): boolean {
  const start = Date.parse(createdAt);
  const duration = TIERS.find((tier) => tier.name === "Intern")?.durationDays ?? 1;
  return !Number.isFinite(start) || now >= start + duration * 24 * 60 * 60 * 1000;
}

// Allocate cents cumulatively so the tier's runs equal its advertised daily amount.
export function getWorkReward(tier: TierInfo, runIndex: number): number {
  const cents = Math.round(tier.dailyIncome * 100);
  const limit = getDailyWorkLimit(tier);
  const index = Math.max(0, Math.min(limit - 1, Math.floor(runIndex)));
  return (Math.round(cents * (index + 1) / limit) - Math.round(cents * index / limit)) / 100;
}

export function workRewardLabel(tier: TierInfo): string {
  const rewards = Array.from({ length: getDailyWorkLimit(tier) }, (_, index) => getWorkReward(tier, index));
  const low = Math.min(...rewards), high = Math.max(...rewards);
  return low === high ? low.toFixed(2) : `${low.toFixed(2)}–${high.toFixed(2)}`;
}