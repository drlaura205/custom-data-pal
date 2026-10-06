import type { Tier } from "@/context/AppContext";

export type Machine = { name: string; emoji: string; duties: string[] };

// Display-only mapping: each membership level is presented as an industrial machine.
export const MACHINES: Record<Tier, Machine> = {
  Intern: { name: "Trial Conveyor Belt", emoji: "🏭", duties: ["Move packaged goods", "Sort small parcels", "Feed the packing line"] },
  C1: { name: "Hydraulic Press", emoji: "🛠️", duties: ["Press metal sheets", "Shape car body panels", "Stamp machine parts"] },
  C2: { name: "CNC Milling Machine", emoji: "⚙️", duties: ["Cut precision parts", "Drill engine blocks", "Mill aluminium frames"] },
  C3: { name: "Industrial Robot Arm", emoji: "🦾", duties: ["Weld steel joints", "Assemble components", "Load finished products"] },
  C4: { name: "Excavator", emoji: "🚜", duties: ["Dig foundations", "Move earth and rock", "Load mining trucks"] },
  C5: { name: "Tower Crane", emoji: "🏗️", duties: ["Lift steel beams", "Place concrete loads", "Build high-rise floors"] },
};
