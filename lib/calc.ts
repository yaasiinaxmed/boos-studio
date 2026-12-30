import { sides, type Land } from "../types/land";
export const fmt = (n: number) => Number(n.toFixed(2));
export function calc(p: Land) {
  const { length: l, width: w, gaps: g } = p,
    area = l * w,
    perimeter = 2 * (l + w);
  const u = l - g.East - g.West,
    v = w - g.North - g.South;
  const scale = Math.min(1, Math.sqrt((area * p.coverage) / 100 / (u * v)));
  const target = u * v * scale * scale;
  const h =
      p.style === 10
        ? Math.min(u, Math.max(target / v, Math.sqrt(target * 1.12)))
        : u * scale,
    d = p.style === 10 ? target / h : v * scale,
    x = g.West + (u - h) * (p.align?.[0] ?? 0.5),
    z = g.North + (v - d) * (p.align?.[1] ?? 0.5);
  const clearance = {
    North: z,
    East: Math.max(0, l - x - h),
    South: Math.max(0, w - z - d),
    West: x,
  };
  const walls = sides.filter((s) => p.height > 0 && clearance[s] >= 0.28);
  const gate = (["South", "West", "North", "East"] as const).find(
    (s) => p.roads.includes(s) && walls.includes(s),
  );
  const wallLength =
    walls.reduce((n, s) => n + (s === "North" || s === "South" ? l : w), 0) -
    (gate ? 3.6 : 0);
  const blocks = Math.ceil(((wallLength * p.height) / 0.08) * 1.05);
  const value = (rate: number) =>
    Math.round(area * p.price * (1 + rate / 100) ** 5);
  return {
    area,
    perimeter,
    boos: area / 400,
    h,
    d,
    x,
    z,
    gate,
    clearance,
    walls,
    wallLength,
    blocks,
    foot: h * d,
    gross:
      h *
      d *
      (p.style === 8 ? p.floors - Math.max(0, p.floors - 5) * 0.25 : p.floors),
    low: value(Math.min(p.low, p.high)),
    high: value(Math.max(p.low, p.high)),
  };
}
