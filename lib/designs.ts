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
    row: number;
    rowKey: string;
    weight: number;
    rowWeight: number;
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
    const groups = Array.from({ length: rows }, (_, r) =>
      types
        .slice(
          Math.floor((r * types.length) / rows),
          Math.floor(((r + 1) * types.length) / rows),
        )
        .map((type) => {
          const key = [level, unit, type, seen[type]++].join("-");
          const custom = p.custom?.[key];
          return {
            type,
            key,
            custom,
            weight: custom?.weight ?? [12, 5, 9, 17, 10, 8, 11, 5][type],
          };
        }),
    );
    const heights = groups.map((group) => group[0].custom?.rowWeight ?? 1);
    const totalHeight = heights.reduce((a, b) => a + b, 0);
    let bottom = z + d;
    for (const [r, row] of groups.entries()) {
      const depth = (d * heights[r]) / totalHeight;
      bottom -= depth;
      const total = row.reduce((n, item) => n + item.weight, 0);
      let left = x + unit * width;
      for (const { type, key, custom, weight } of row) {
        const span = (width * weight) / total;
        const w = Math.min(p.length, custom?.w ?? span),
          size = Math.min(p.width, custom?.d ?? depth);
        if (!custom?.removed)
          cells.push({
            key,
            type,
            unit,
            row: r,
            rowKey: row[0].key,
            weight,
            rowWeight: heights[r],
            x: Math.max(0, Math.min(p.length - w, custom?.x ?? left)),
            z: Math.max(0, Math.min(p.width - size, custom?.z ?? bottom)),
            w,
            d: size,
          });
        left += span;
      }
    }
  }
  return cells;
}

// Change the share assigned to one room and its row while keeping the unit bounds fixed.
export function balanceRoom(p: Land, key: string, w: number, d: number) {
  const [level, unit] = key.split("-").map(Number);
  const rooms = layout(p, level).filter((r) => r.unit === unit);
  const selected = rooms.find((r) => r.key === key);
  if (!selected) return;
  const own = rooms.filter((r) => r.row === selected.row);
  const rows = [...new Map(rooms.map((r) => [r.row, r])).values()];
  const c = calc(p),
    width = c.h / p.units;
  if (
    rooms.some((r) => {
      const v = p.custom?.[r.key];
      return v?.x != null || v?.z != null || v?.w != null || v?.d != null;
    }) ||
    Math.abs(rooms.reduce((n, r) => n + r.w * r.d, 0) - width * c.d) > 0.0001
  )
    return;
  const otherWidth = own
    .filter((r) => r !== selected)
    .reduce((n, r) => n + r.weight, 0);
  const otherDepth = rows
    .filter((r) => r.row !== selected.row)
    .reduce((n, r) => n + r.rowWeight, 0);
  const custom = { ...p.custom };
  if (otherWidth && w > 0 && w < width)
    custom[key] = { ...custom[key], weight: (otherWidth * w) / (width - w) };
  if (otherDepth && d > 0 && d < c.d)
    custom[selected.rowKey] = {
      ...custom[selected.rowKey],
      rowWeight: (otherDepth * d) / (c.d - d),
    };
  return {
    custom,
    width,
    depth: c.d,
    horizontal: !!otherWidth,
    vertical: !!otherDepth,
  };
}
