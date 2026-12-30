import type { Land } from "@/types/land";
import { designs } from "./designs";
export const cladding = [
  "Smooth plaster",
  "Limestone",
  "Face brick",
  "Teak boards",
  "Cast concrete",
] as const;
export const palette = ["#f5f3ec", "#d7c3a6", "#b46042", "#905533", "#adb2b6"];
export const surfaces = ["wall", "accent", "glass", "roof", "fence"] as const;
export function finishes(p: Land) {
  const slate = p.material.startsWith("Slate");
  return {
    wall: slate
      ? "#68737d"
      : p.material.startsWith("Sand")
        ? "#e3c49f"
        : "#f5f3ec",
    accent: slate ? "#c79968" : designs[p.style].accent,
    glass: p.style === 8 ? "#155584" : p.style === 5 ? "#216596" : "#324556",
    roof: p.style === 2 ? "#a43930" : p.style === 3 ? "#e9ca9d" : "#babbb5",
    fence: "#d5c5ae",
    ...(p.material.startsWith("Limestone")
      ? {
          accent: "#402e2b",
          wall: "#dac6aa",
          glass: "#27435c",
          roof: "#677381",
        }
      : {}),
    ...p.finish,
  };
}
