import type { Land } from "../types/land";
export const fmt = (n: number) => Number(n.toFixed(2));
export function calc(p: Land) {
  const { length: l, width: w, gaps: g } = p,
    area = l * w,
    perimeter = 2 * (l + w);
  const u = l - g.East - g.West,
    v = w - g.North - g.South;
  const scale = Math.min(1, Math.sqrt((area * p.coverage) / 100 / (u * v)));
  const h = u * scale,
    d = v * scale,
    x = g.West + (u - h) / 2,
    z = g.North + (v - d) / 2;
  const gate = (["South", "West", "North", "East"] as const).find((s) =>
    p.roads.includes(s),
  );
  const clearance = { North: z, East: l - x - h, South: w - z - d, West: x };
  const blocks = Math.ceil(
    (((perimeter - (gate ? 3.6 : 0)) * p.height) / 0.08) * 1.05,
  );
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
    blocks,
    foot: h * d,
    low: value(Math.min(p.low, p.high)),
    high: value(Math.max(p.low, p.high)),
  };
}
