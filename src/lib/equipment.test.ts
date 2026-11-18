import { expect, test } from "bun:test";
import { TIERS, getDailyWorkLimit, getWorkReward, getCompletedDailyWork } from "./equipment";

test("Intern has no expiry", () => {
  expect(TIERS.find(t => t.name === "Intern")?.durationDays).toBe(0);
});

test("Intern receives exactly two $1 tasks each day", () => {
  const tier = TIERS.find(t => t.name === "Intern");
  if (!tier) throw new Error("Intern tier missing");
  expect(getDailyWorkLimit(tier)).toBe(2);
  expect([getWorkReward(tier, 0), getWorkReward(tier, 1)]).toEqual([1, 1]);
});

test("V4.1 costs $175, earns $8 a day for 250 days, and is open for purchase", () => {
  const tier = TIERS.find(t => t.name === "C41");
  if (!tier) throw new Error("V4.1 tier missing");
  expect(tier.price).toBe(175);
  expect(tier.dailyIncome).toBe(8);
  expect(tier.durationDays).toBe(250);
  expect(tier.locked).toBe(false);
  expect(getDailyWorkLimit(tier)).toBe(3);
  const runs = [getWorkReward(tier, 0), getWorkReward(tier, 1), getWorkReward(tier, 2)];
  expect(runs.reduce((a, b) => a + b, 0)).toBeCloseTo(8, 10);
});

test("Intern daily counter resets the next UTC day, regardless of lifetime work", () => {
  expect(getCompletedDailyWork("2026-10-18", 2, "2026-10-18")).toBe(2);
  expect(getCompletedDailyWork("2026-10-18", 2, "2026-10-19")).toBe(0);
  expect(getCompletedDailyWork(null, 0, "2026-10-18")).toBe(0);
});