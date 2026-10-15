import { describe, expect, it } from "vitest";
import { groupTeamMembers, type TeamRow } from "./team-report";

const member = (level: number): TeamRow => ({
  id: `member-${level}`, phone: "254700123456", tier: "C1", level,
  deposits_total: 20, task_rewards_total: 3, commission_earned: 1.8, created_at: "2026-10-12T10:00:00Z",
});

describe("team report RPC records", () => {
  it("maps numeric levels to report groups and preserves member fields", () => {
    const groups = groupTeamMembers([member(1), member(2), member(3)]);
    expect(groups.A[0]).toMatchObject({ id: "member-1", level: "A", deposits_total: 20, task_rewards_total: 3, commission_earned: 1.8, created_at: "2026-10-12T10:00:00Z" });
    expect(groups.B.map(row => row.id)).toEqual(["member-2"]);
    expect(groups.C.map(row => row.id)).toEqual(["member-3"]);
  });
  it("does not crash on empty results or unknown levels", () => {
    expect(groupTeamMembers([])).toEqual({ A: [], B: [], C: [] });
    expect(groupTeamMembers([member(4)])).toEqual({ A: [], B: [], C: [] });
  });
});