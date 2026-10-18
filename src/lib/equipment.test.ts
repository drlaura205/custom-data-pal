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

test("Intern daily counter resets the next UTC day, regardless of lifetime work", () => {
  expect(getCompletedDailyWork("2026-10-18", 2, "2026-10-18")).toBe(2);
  expect(getCompletedDailyWork("2026-10-18", 2, "2026-10-19")).toBe(0);
  expect(getCompletedDailyWork(null, 0, "2026-10-18")).toBe(0);
});