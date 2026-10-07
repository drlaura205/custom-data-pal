import type { Tier } from "@/lib/equipment";
import intern from "@/assets/machine-intern.png";
import c1 from "@/assets/machine-c1.png";
import c2 from "@/assets/machine-c2.png";
import c3 from "@/assets/machine-c3.png";
import c4 from "@/assets/machine-c4.png";
import c5 from "@/assets/machine-c5.png";
import c6 from "@/assets/machine-c6.png";
import c7 from "@/assets/machine-c7.png";
import c8 from "@/assets/machine-c8.png";

export type Machine = { name: string; emoji: string; image: string; duties: string[] };

// Display-only mapping: each membership level is presented as an industrial machine.
export const MACHINES: Record<Tier, Machine> = {
  Intern: { name: "Conveyor Belt", emoji: "🏭", image: intern, duties: ["Move packaged goods", "Sort small parcels", "Feed the packing line"] },
  C1: { name: "Sheet Metal Press", emoji: "🛠️", image: c1, duties: ["Press metal sheets", "Shape car body panels", "Stamp machine parts"] },
  C2: { name: "Precision CNC Mill", emoji: "⚙️", image: c2, duties: ["Cut precision parts", "Drill engine blocks", "Mill aluminium frames"] },
  C3: { name: "Robotic Welding Arm", emoji: "🦾", image: c3, duties: ["Weld steel joints", "Assemble components", "Load finished products"] },
  C4: { name: "Tracked Excavator", emoji: "🚜", image: c4, duties: ["Dig foundations", "Move earth and rock", "Load mining trucks"] },
  C5: { name: "Construction Tower Crane", emoji: "🏗️", image: c5, duties: ["Lift steel beams", "Place concrete loads", "Build high-rise floors"] },
  C6: { name: "Industrial Wheel Loader", emoji: "🚜", image: c6, duties: ["Load aggregate piles", "Move construction materials", "Feed the processing hopper"] },
  C7: { name: "Mining Haul Truck", emoji: "🚛", image: c7, duties: ["Transport mined ore", "Haul rock to the crusher", "Unload bulk materials"] },
  C8: { name: "Heavy Crawler Crane", emoji: "🏗️", image: c8, duties: ["Lift heavy steel structures", "Position bridge sections", "Move industrial modules"] },
};
