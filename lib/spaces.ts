import { decor } from "./decor";
import type { Passage, Rect } from "./designs";
import type { Land } from "@/types/land";
import { floorPlan, names, somali, colors } from "./designs";

export function floorRooms(p: Land, level: number, so: boolean) {
  const { cells, passages } = floorPlan(p, level);
  const rooms: Space[] = cells.map((r) => ({
    ...r,
    decor: decor(p, level, r.unit, r.key, r.type),
    doorWidth: p.custom?.[r.key]?.doorWidth,
    doorPosition: p.custom?.[r.key]?.doorPosition,
    name: p.custom?.[r.key]?.name || (so ? somali : names)[r.type],
    color: p.custom?.[r.key]?.color || colors[r.type],
  }));
  for (const r of passages)
    rooms.push({
      ...r,
      decor: decor(p, level, r.unit, r.key, -2),
      type: -2,
      name: labels[r.kind][so ? 1 : 0],
      color:
        r.kind === "lift"
          ? "#b4cce7"
          : r.kind === "stairs"
            ? "#c8d3dd"
            : "#f6f5f1",
    });
  if (!level)
    p.drawings.forEach(({ kind, a, b, name, color }, i) => {
      if (kind === "Room")
        rooms.push({
          x: Math.min(a[0], b[0]),
          z: Math.min(a[1], b[1]),
          w: Math.abs(a[0] - b[0]),
          d: Math.abs(a[1] - b[1]),
          key: "manual-" + i,

          decor: decor(p, level, -1, "manual-" + i, -1),
          type: -1,
          unit: -1,
          name: name || (so ? "Qol" : "Room"),
          color: color || colors[0],
        });
    });
  return rooms;
}

const labels = {
  hall: ["Hall", "Marin"],
  corridor: ["Corridor", "Waddo gudaha"],
  lift: ["Elevator", "Wiish"],
  stairs: ["Stairs", "Jaranjaro"],
};
export type Space = Rect & {
  decor: ReturnType<typeof decor>;
  doorWidth?: number;
  doorPosition?: number;
  key: string;
  type: number;
  unit: number;
  name: string;
  color: string;
  kind?: Passage["kind"];
  row?: number;
};
export type Opening = {
  axis: number;
  fixed: number;
  a: number;
  b: number;
  side: number;
  other: Space;
};
export function edge(room: Space, rooms: Space[], axis: number, side: number) {
  const { x, z, w, d } = room;
  const fixed = axis ? x + (side > 0 ? w : 0) : z + (side > 0 ? d : 0),
    start = axis ? z : x,
    end = start + (axis ? d : w);
  const openings: Opening[] = [];
  let exterior = true;
  for (const other of rooms) {
    if (other === room) continue;
    const opposite = axis
      ? other.x + (side < 0 ? other.w : 0)
      : other.z + (side < 0 ? other.d : 0);
    if (Math.abs(opposite - fixed) > 0.0001) continue;
    const a = Math.max(start, axis ? other.z : other.x),
      b = Math.min(end, axis ? other.z + other.d : other.x + other.w);
    if (b - a < 0.0001) continue;
    exterior = false;
    const hall =
      room.kind === "hall" ? room : other.kind === "hall" ? other : null;
    const neighbor = hall === room ? other : room;
    const connected = hall
      ? neighbor.kind === "corridor"
        ? !axis && neighbor.z < hall.z
        : !neighbor.kind && hall.unit === neighbor.unit
      : (room.unit === -2 && other.unit === -2) ||
        (room.type === -1 && other.type === -1);
    if (!connected) continue;
    const half = Math.min(
      room.unit === -2 && other.unit === -2
        ? 0.76
        : (neighbor.doorWidth ?? 1.02) / 2,
      (b - a) * 0.4,
    );
    const margin = Math.min(0.1, (b - a - 2 * half) / 2);
    const mid =
      a +
      half +
      margin +
      (b - a - 2 * (half + margin)) * (neighbor.doorPosition ?? 0.5);
    openings.push({ axis, fixed, a: mid - half, b: mid + half, side, other });
  }
  return { fixed, start, end, openings, exterior };
}
export function doors(rooms: Space[]) {
  return rooms.flatMap((r) =>
    [0, 1].flatMap((axis) =>
      edge(r, rooms, axis, 1).openings.map((o) => ({ ...o, room: r })),
    ),
  );
}
