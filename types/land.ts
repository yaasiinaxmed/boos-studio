export const sides = ["North", "East", "South", "West"] as const;
export type Side = (typeof sides)[number];
export const layers = [
  "House",
  "Rooms",
  "Boundary",
  "Landscape",
  "Roads",
  "Dimensions",
  "Drawings",
] as const;
export type Layer = (typeof layers)[number];
export type Point = [number, number];
export type RoomEdit = {
  doorWidth?: number;
  doorPosition?: number;
  name?: string;
  color?: string;
  x?: number;
  z?: number;
  w?: number;
  d?: number;
  weight?: number;
  rowWeight?: number;
  removed?: boolean;
};
export type Drawing = {
  name?: string;
  color?: string;
  kind: "Wall" | "Room" | "Measure";
  a: Point;
  b: Point;
};
export type Land = {
  interiors?: Record<string, import("@/lib/decor").Decor>;
  access?: "stairs" | "lift" | "none";
  corridorWidth?: number;
  hallWidth?: number;
  plans?: Record<string, { rooms?: number[]; hallWidth?: number }>;

  finish?: Partial<
    Record<"wall" | "accent" | "glass" | "roof" | "fence", string>
  >;
  cladding?: number;
  previousPlot?: Pick<
    Land,
    "length" | "width" | "coverage" | "height" | "gaps" | "align"
  >;
  align?: Point;
  custom?: Record<string, RoomEdit>;
  style: number;
  rooms: number[];
  units: number;
  lot: string;
  location: string;
  length: number;
  width: number;
  floors: number;
  coverage: number;
  height: number;
  roads: Side[];
  gaps: Record<Side, number>;
  material: string;
  hidden: Layer[];
  drawings: Drawing[];
};
export const initial: Land = {
  style: 0,
  rooms: [3, 2, 1, 1, 1, 0, 0, 0],
  units: 1,
  lot: "Lot 1750",
  location: "Yaaqshiid District, Mogadishu, Somalia",
  length: 20,
  width: 15,
  floors: 2,
  coverage: 40,
  height: 1.8,
  roads: ["South", "West"],
  gaps: { North: 1.5, East: 2, South: 5, West: 2 },
  material: "Ivory plaster & teak",
  hidden: [],
  drawings: [],
};
export const angles = [
  "Perspective",
  "Front",
  "Left",
  "Right",
  "Rear",
  "Aerial",
];
