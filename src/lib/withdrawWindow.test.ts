import { expect, test } from "bun:test";
import { MIN_WITHDRAWAL, WITHDRAWAL_PRESETS } from "./withdrawWindow";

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
