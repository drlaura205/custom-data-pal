import { expect, test } from "bun:test";
import { MIN_WITHDRAWAL, WITHDRAWAL_PRESETS, minWithdrawalFor, EARLY_MIN_WITHDRAWAL, isTaskDayOpen } from "./withdrawWindow";

test("withdrawal quick-selects start at the minimum and only go up", () => {
  expect(WITHDRAWAL_PRESETS[0]).toBe(MIN_WITHDRAWAL);
  expect(WITHDRAWAL_PRESETS).toEqual([...WITHDRAWAL_PRESETS].sort((a, b) => a - b));
  expect(new Set(WITHDRAWAL_PRESETS).size).toBe(WITHDRAWAL_PRESETS.length);
  expect(WITHDRAWAL_PRESETS.every((p) => p >= MIN_WITHDRAWAL)).toBe(true);
});

test("withdrawal quick-selects cover the low amounts the owner asked for", () => {
  for (const amount of [5, 10, 20, 50, 70, 100]) {
    expect(WITHDRAWAL_PRESETS).toContain(amount);
  }
});

test("interns among the first 4 invitees can withdraw from $2", () => {
  expect(minWithdrawalFor("Intern", 1)).toBe(EARLY_MIN_WITHDRAWAL);
  expect(minWithdrawalFor("Intern", 4)).toBe(EARLY_MIN_WITHDRAWAL);
});

test("upgraded members always withdraw from $5, even in the first 4 invitees", () => {
  for (const tier of ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"]) {
    expect(minWithdrawalFor(tier, 1)).toBe(MIN_WITHDRAWAL);
    expect(minWithdrawalFor(tier, 4)).toBe(MIN_WITHDRAWAL);
  }
});

test("from the 5th invitee onward the minimum is $5 regardless of tier", () => {
  expect(minWithdrawalFor("Intern", 5)).toBe(MIN_WITHDRAWAL);
  expect(minWithdrawalFor("C1", 5)).toBe(MIN_WITHDRAWAL);
});

test("all levels can work Monday through Saturday, including Saturday October 17", () => {
  for (const tier of ["Intern", "C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"]) {
    for (const day of [12, 13, 14, 15, 16, 17]) {
      expect(isTaskDayOpen(tier, new Date(`2026-10-${day}T06:39:00Z`))).toBe(true);
    }
  }
});

test("paid levels have Sunday closed according to the UK work calendar", () => {
  for (const tier of ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"]) {
    expect(isTaskDayOpen(tier, new Date("2026-10-18T06:39:00Z"))).toBe(false);
    expect(isTaskDayOpen(tier, new Date("2026-10-17T23:00:00Z"))).toBe(false);
  }
});

test("Interns can work any hour including Sunday immediately after registration", () => {
  for (const hour of [0, 8, 14, 20, 23]) {
    expect(isTaskDayOpen("Intern", new Date(`2026-10-18T${String(hour).padStart(2, "0")}:00:00Z`))).toBe(true);
  }
});
