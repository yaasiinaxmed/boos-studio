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
    floors: 25,
    detail: "Curved blue curtain walls, twin wings and a shared podium",
    accent: "#cfdfec",
  },
  {
    name: "Cadani Tower 2",
    floors: 12,
    detail: "White and silver apartment block, corner balconies and red fins",
    accent: "#a12b32",
  },
  {
    name: "Palm villa",
    floors: 2,
    detail:
      "White stucco volumes, framed entry, walnut battens, corner glazing and a stone garden wall",
    accent: "#75432a",
  },
  {
    name: "Villa Somalia",
    floors: 2,
    detail: "Limestone, dark timber wings and a four-column entrance",
    accent: "#402e2b",
  },
] as const;
export const apartment = (i: number) => i >= 4 && i <= 9;
export const tower = (i: number) => i === 8 || i === 9;
export function sitePreset(p: Land, style: number): Partial<Land> {
  const { length, width, coverage, gaps, height, align } = p;
  const saved = p.previousPlot ?? {
    length,
    width,
    coverage,
    gaps,
    height,
    align,
  };
  const minX = Math.max(0, ...p.drawings.flatMap((d) => [d.a[0], d.b[0]]));
  const minZ = Math.max(0, ...p.drawings.flatMap((d) => [d.a[1], d.b[1]]));
  if (!tower(style))
    return p.previousPlot
      ? {
          ...saved,
          length: Math.max(minX, saved.length),
          width: Math.max(minZ, saved.width),
          previousPlot: undefined,
        }
      : {};
  return {
    previousPlot: saved,
    length: Math.max(minX, style === 8 ? 68 : 32),
    width: Math.max(minZ, style === 8 ? 54 : 24),
    height: 0,
    align: [0.5, 0.5],
    coverage: 100,
    gaps: { North: 2, South: 2, East: 2, West: 2 },
  };
}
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
  const apt = apartment(style);
  return {
    style,
    floors: designs[style].floors,
    units: style === 8 ? 12 : apt ? 2 : 1,
    rooms: apt ? [2, 1, 1, 1, 0, 0, 0, 0] : [3, 2, 1, 1, 1, 0, 0, 0],
    material:
      style === 11
        ? "Limestone & dark timber"
        : [1, 2, 4].includes(style)
          ? "Sand stucco & teak"
          : "Ivory plaster & teak",
  };
}
// Place apartments into the occupied quadrants of the Dahab floor plate.
export function unitBox(p: Land, level: number, unit: number) {
  const c = calc(p);
  if (p.style !== 8 || p.units < 3)
    return {
      x: c.x + (unit * c.h) / p.units,
      z: c.z,
      w: c.h / p.units,
      d: c.d,
    };
  const upper = level >= 5;
  const north = upper ? Math.round((p.units * 2) / 3) : Math.ceil(p.units / 2);
  const lower = unit >= north;
  const index = lower ? unit - north : unit;
  const count = lower ? p.units - north : north;
  const span = lower && upper ? c.h / 2 : c.h;
  const rows = count >= 4 && span / count < c.d / 4 ? 2 : 1;
  const mid = Math.ceil(count / rows);
  const second = index >= mid;
  const cols = second ? count - mid : mid;
  const w = span / cols,
    d = c.d / (2 * rows);
  return {
    x: c.x + c.h - span + (second ? index - mid : index) * w,
    z: c.z + (lower ? c.d / 2 : 0) + (second ? d : 0),
    w,
    d,
  };
}
export function layout(p: Land, level: number) {
  const apt = apartment(p.style);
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
  for (let unit = 0; unit < p.units; unit++) {
    const { x, z, w: width, d } = unitBox(p, level, unit);
    const rows = Math.max(
      1,
      Math.min(types.length, Math.round(Math.sqrt((types.length * d) / width))),
    );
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
      let left = x;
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
  const c = unitBox(p, level, unit),
    width = c.w;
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
