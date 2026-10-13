import type { Database } from "@/integrations/supabase/types";

export type TeamRow = Database["public"]["Functions"]["get_my_downline"]["Returns"][number];
export type TeamLevel = "A" | "B" | "C";
export type TeamMember = Omit<TeamRow, "level"> & {
  level: TeamLevel;
  task_rewards_total: number;
  commission_earned: number;
};

export function groupTeamMembers(rows: TeamRow[]) {
  const grouped: Record<TeamLevel, TeamMember[]> = { A: [], B: [], C: [] };
  for (const row of rows) {
    const level = row.level === 1 ? "A" : row.level === 2 ? "B" : row.level === 3 ? "C" : null;
    if (!level) continue;
    grouped[level].push({ ...row, level, task_rewards_total: 0, commission_earned: 0 });
  }
  return grouped;
}