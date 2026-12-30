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
    rooms:
      style === 8
        ? [2, 2, 1, 1, 1, 0, 0, 0]
        : style === 11
          ? [3, 2, 1, 1, 1, 1, 1, 0]
          : apt
            ? [2, 1, 1, 1, 0, 0, 0, 0]
            : [3, 2, 1, 1, 1, 0, 0, 0],
    material:
      style === 11
        ? "Limestone & dark timber"
        : [1, 2, 4].includes(style)
          ? "Sand stucco & teak"
          : "Ivory plaster & teak",
  };
}
export type Rect = { x: number; z: number; w: number; d: number };
export type Passage = Rect & {
  kind: "hall" | "corridor" | "lift" | "stairs";
  key: string;
  unit: number;
};
export function accessType(p: Land) {
  return p.floors === 1
    ? "none"
    : (p.access ?? (apartment(p.style) ? "lift" : "stairs"));
}
function floorPlate(p: Land, level: number) {
  const c = calc(p),
    apt = apartment(p.style),
    access = accessType(p),
    multi = access !== "none";
  const passages: Passage[] = [];
  const units: Rect[] = [];
  const wings = p.style === 8 && p.units >= 3;
  const upper = wings && level >= 5;
  const core =
    multi || wings
      ? Math.min(access === "stairs" ? 1.45 : 1.9, c.h * (wings ? 0.15 : 0.21))
      : 0;
  if (core) {
    const x = c.x + c.h - core,
      depth = multi
        ? Math.min(access === "lift" ? 2.1 : 3, c.d * (wings ? 0.18 : 0.36))
        : 0;
    if (multi)
      passages.push({
        kind: access,
        key: "core",
        unit: -2,
        x,
        z: c.z + c.d - depth,
        w: core,
        d: depth,
      });
    passages.push({
      kind: "corridor",
      key: "landing",
      unit: -2,
      x,
      z: c.z,
      w: core,
      d: c.d - depth,
    });
  }
  function band(x: number, z: number, w: number, d: number, n: number) {
    const access =
      apt || multi ? Math.min(p.corridorWidth ?? 1.65, d * 0.32) : 0;
    if (access)
      passages.push({
        kind: "corridor",
        key: "corridor-" + units.length,
        unit: -2,
        x,
        z,
        w,
        d: access,
      });
    for (let i = 0; i < n; i++)
      units.push({
        x: x + (i * w) / n,
        z: z + access,
        w: w / n,
        d: d - access,
      });
  }
  if (wings) {
    const north = upper
      ? Math.round((p.units * 2) / 3)
      : Math.ceil(p.units / 2);
    for (const lower of [false, true]) {
      const n = lower ? p.units - north : north;
      const offset = lower && upper ? c.h / 2 : 0;
      const w = c.h - offset - core,
        z = c.z + (lower ? c.d / 2 : 0);
      const rows = n >= 4 && w / n < c.d / 4 ? 2 : 1,
        first = Math.ceil(n / rows);
      band(c.x + offset, z, w, c.d / (2 * rows), first);
      if (rows === 2) band(c.x + offset, z + c.d / 4, w, c.d / 4, n - first);
    }
  } else band(c.x, c.z, c.h - core, c.d, p.units);
  return { units, passages };
}
export function unitBox(p: Land, level: number, unit: number) {
  return floorPlate(p, level).units[unit];
}
function hallWidth(p: Land, level: number, unit: number, width: number) {
  return Math.min(
    p.plans?.[level + "-" + unit]?.hallWidth ?? p.hallWidth ?? 1.35,
    width * 0.36,
  );
}
export function roomCounts(p: Land, level: number, unit: number) {
  const override = p.plans?.[level + "-" + unit]?.rooms;
  if (override || apartment(p.style)) return override ?? p.rooms;
  const list = ordered(p.rooms, p.style);
  const items = list.slice(
    Math.ceil((level * list.length) / p.floors),
    Math.ceil(((level + 1) * list.length) / p.floors),
  );
  return p.rooms.map((_, type) => items.filter((t) => t === type).length);
}
function ordered(counts: number[], style: number) {
  const order =
    style === 11
      ? [3, 5, 4, 2, 1, 6, 0, 7]
      : style === 8
        ? [3, 4, 2, 0, 1, 5, 6, 7]
        : [3, 2, 4, 1, 0, 6, 5, 7];
  return order.flatMap((i) => Array<number>(counts[i]).fill(i));
}

export function floorPlan(p: Land, level: number) {
  const { units, passages } = floorPlate(p, level);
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
  for (const [unit, box] of units.entries()) {
    const types = ordered(roomCounts(p, level, unit), p.style);
    const { x, z, w, d } = box;
    const hall = types.length ? hallWidth(p, level, unit, w) : w;
    const width = w - hall;
    const rows = Math.min(2, types.length);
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
    // Two banks of rooms. Every room fronts the same private hall.
    const shares = groups.map((g) => g[0].custom?.rowWeight ?? 1);
    const left =
      rows === 2 ? (width * shares[0]) / (shares[0] + shares[1]) : width / 2;
    const split = rows === 1 ? width : left;
    passages.push({
      kind: "hall",
      key: "hall-" + unit,
      unit,
      x: x + split,
      z,
      w: hall,
      d,
    });
    for (const [r, row] of groups.entries()) {
      const span = r ? width - split : split;
      const total = row.reduce((n, item) => n + item.weight, 0);
      let bottom = z + d;
      for (const { type, key, custom, weight } of row) {
        const depth = (d * weight) / total;
        bottom -= depth;
        if (!custom?.removed) {
          const rw = Math.min(p.length, custom?.w ?? span),
            rd = Math.min(p.width, custom?.d ?? depth);
          cells.push({
            key,
            type,
            unit,
            row: r,
            rowKey: row[0].key,
            weight,
            rowWeight: shares[r],
            x: Math.max(
              0,
              Math.min(p.length - rw, custom?.x ?? (r ? x + split + hall : x)),
            ),
            z: Math.max(0, Math.min(p.width - rd, custom?.z ?? bottom)),
            w: rw,
            d: rd,
          });
        }
      }
    }
  }
  return { cells, passages };
}
export function layout(p: Land, level: number) {
  return floorPlan(p, level).cells;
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
    width = c.w - hallWidth(p, level, unit, c.w);
  if (
    rooms.some((r) => {
      const v = p.custom?.[r.key];
      return v?.x != null || v?.z != null || v?.w != null || v?.d != null;
    }) ||
    Math.abs(rooms.reduce((n, r) => n + r.w * r.d, 0) - width * c.d) > 0.0001
  )
    return;
  const along = own
    .filter((r) => r !== selected)
    .reduce((n, r) => n + r.weight, 0);
  const across = rows
    .filter((r) => r.row !== selected.row)
    .reduce((n, r) => n + r.rowWeight, 0);
  const custom = { ...p.custom };
  if (along && d > 0 && d < c.d)
    custom[key] = { ...custom[key], weight: (along * d) / (c.d - d) };
  if (across && w > 0 && w < width)
    custom[selected.rowKey] = {
      ...custom[selected.rowKey],
      rowWeight: (across * w) / (width - w),
    };
  return { custom, width, depth: c.d, horizontal: !!across, vertical: !!along };
}
