import type { Tier } from "@/context/AppContext";
import intern from "@/assets/machine-intern.png";
import c1 from "@/assets/machine-c1.png";
import c2 from "@/assets/machine-c2.png";
import c3 from "@/assets/machine-c3.png";
import c4 from "@/assets/machine-c4.png";
import c5 from "@/assets/machine-c5.png";

export type Machine = { name: string; emoji: string; image: string; duties: string[] };

// Display-only mapping: each membership level is presented as an industrial machine.
export const MACHINES: Record<Tier, Machine> = {
  Intern: { name: "Conveyor Belt", emoji: "🏭", image: intern, duties: ["Move packaged goods", "Sort small parcels", "Feed the packing line"] },
  C1: { name: "Hydraulic Press", emoji: "🛠️", image: c1, duties: ["Press metal sheets", "Shape car body panels", "Stamp machine parts"] },
  C2: { name: "CNC Milling Machine", emoji: "⚙️", image: c2, duties: ["Cut precision parts", "Drill engine blocks", "Mill aluminium frames"] },
  C3: { name: "Industrial Robot Arm", emoji: "🦾", image: c3, duties: ["Weld steel joints", "Assemble components", "Load finished products"] },
  C4: { name: "Excavator", emoji: "🚜", image: c4, duties: ["Dig foundations", "Move earth and rock", "Load mining trucks"] },
  C5: { name: "Tower Crane", emoji: "🏗️", image: c5, duties: ["Lift steel beams", "Place concrete loads", "Build high-rise floors"] },
};
