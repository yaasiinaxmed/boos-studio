import type { Land } from "../types/land";
import { calc } from "./calc";
export const designs = [
  {
    name: "Modern villa",
    floors: 2,
    detail: "Flat roof, teak screens and a full balcony",
    accent: "#aa6638",
  },
  {
    name: "City bungalow",
    floors: 1,
    detail: "Warm parapet, barred windows and metal gate",
    accent: "#bf764a",
  },
  {
    name: "Garden villa",
    floors: 1,
    detail: "Red hip roof and a sheltered stone porch",
    accent: "#b73b31",
  },
  {
    name: "Coastal duplex",
    floors: 2,
    detail: "Cream pitched roof and terracotta balcony",
    accent: "#bc5933",
  },
  {
    name: "Courtyard homes",
    floors: 2,
    detail: "Coffee frames and twin rooftop canopies",
    accent: "#663c2b",
  },
  {
    name: "Ocean apartments",
    floors: 9,
    detail: "Blue glass and gold balcony bands",
    accent: "#eba81e",
  },
  {
    name: "Terrace apartments",
    floors: 8,
    detail: "Brick corners and a glazed street lobby",
    accent: "#b86543",
  },
  {
    name: "Skyline apartments",
    floors: 10,
    detail: "Charcoal fins and gold vertical screens",
    accent: "#32353c",
  },
  {
    name: "Dahab Tower",
    floors: 20,
    detail: "Curved blue curtain walls, twin wings and a shared podium",
    accent: "#3377a1",
  },
  {
    name: "Cadani Tower 2",
    floors: 12,
    detail: "White and silver apartment block, corner balconies and red fins",
    accent: "#a12b32",
  },
] as const;
export const names = [
  "Bedroom",
  "Bathroom",
  "Kitchen",
  "Living room",
  "Dining room",
  "Office",
  "Guest room",
  "Laundry",
] as const;
export const somali = [
  "Qol jiif",
  "Musqul",
  "Jiko",
  "Fadhi",
  "Qol cunto",
  "Xafiis",
  "Qol marti",
  "Dhar dhaqid",
];
export const colors = [
  "#d7e6ff",
  "#c1efef",
  "#ffe2b7",
  "#d7efcf",
  "#f8e5bd",
  "#e6dcff",
  "#ffd9d6",
  "#dce4eb",
];
export function preset(style: number) {
  const apt = style >= 4;
  return {
    style,
    floors: designs[style].floors,
    units: apt ? 2 : 1,
    rooms: apt ? [2, 1, 1, 1, 0, 0, 0, 0] : [3, 2, 1, 1, 1, 0, 0, 0],
    material: [1, 2, 4].includes(style)
      ? "Sand stucco & teak"
      : "Ivory plaster & teak",
  };
}
export function layout(p: Land, level: number) {
  const { h, d, x, z } = calc(p),
    apt = p.style >= 4;
  const cells: {
    key: string;
    x: number;
    z: number;
    w: number;
    d: number;
    type: number;
    unit: number;
  }[] = [];
  const list = [3, 2, 4, 1, 0, 6, 5, 7].flatMap((i) =>
    Array<number>(p.rooms[i]).fill(i),
  );
  const count = apt ? 1 : p.floors;
  const items = list.slice(
    Math.ceil((level * list.length) / count),
    Math.ceil(((level + 1) * list.length) / count),
  );
  const types = apt ? list : items;
  if (!types.length) return cells;
  const width = h / p.units;
  const rows = Math.max(
    1,
    Math.min(types.length, Math.round(Math.sqrt((types.length * d) / width))),
  );
  for (let unit = 0; unit < p.units; unit++) {
    const seen = Array<number>(names.length).fill(0);
    for (let r = 0; r < rows; r++) {
      const row = types.slice(
        Math.floor((r * types.length) / rows),
        Math.floor(((r + 1) * types.length) / rows),
      );
      const size = (i: number) => [12, 5, 9, 17, 10, 8, 11, 5][i];
      const total = row.reduce((n, i) => n + size(i), 0);
      let left = x + unit * width;
      for (const type of row) {
        const w = (width * size(type)) / total;
        const key = [level, unit, type, seen[type]++].join("-");
        const custom = p.custom?.[key];
        if (!custom?.removed)
          cells.push({
            key,
            x: Math.max(0, Math.min(p.length - w, custom?.x ?? left)),
            z: Math.max(
              0,
              Math.min(
                p.width - d / rows,
                custom?.z ?? z + (d * (rows - r - 1)) / rows,
              ),
            ),
            w,
            d: d / rows,
            type,
            unit,
          });
        left += w;
      }
    }
  }
  return cells;
}
