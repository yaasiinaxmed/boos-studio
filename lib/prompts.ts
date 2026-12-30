import { suites } from "./decor";
import { finishes, cladding } from "./finishes";
import { accessType, apartment, designs, names } from "./designs";
import { calc } from "./calc";
import type { Land } from "../types/land";
export function prompt(p: Land, angle: string, sun: boolean, mesh: boolean) {
  const c = calc(p);
  return `${mesh ? "Build an editable 3D architectural model with separate named meshes, metric units, PBR materials, lights and cameras" : "Render a realistic architectural visualization"} of ${p.lot}, ${p.location}.
Plot ${p.length} m east-west × ${p.width} m north-south. Roads on ${p.roads.join(", ") || "no edges"}, adjoining lots elsewhere. ${c.gate ? "3.6 m gate on " + c.gate + " edge, centered 3 m from the " + (["South", "North"].includes(c.gate) ? "west" : "north") + " end. " + (c.clearance[c.gate] >= 5 ? "Add 3 × 5 m parking." : "Keep entry clear.") : "No separate gate."}
${c.walls.length ? p.height + " m boundary walls along " + c.walls.join(", ") : "No compound wall"}. ${designs[p.style].name} with ${designs[p.style].detail}, ${p.floors} floors at 3.2 m each, ${cladding[p.cladding ?? 0]}, colors ${JSON.stringify(finishes(p))}, dark framed glazing${c.area - c.foot > 1 ? ", planted garden" : ""}. Footprint ${c.h} × ${c.d} m. Estimated gross area ${c.gross} m². ${p.style === 8 ? "Above level 5 recess the southwest quarter for an L-shaped upper plate, with a clear podium terrace free of trees." : ""} Actual setbacks in m ${JSON.stringify(c.clearance)}.
${apartment(p.style) ? p.units + " apartments per floor, " + p.units * p.floors + " in total. Per apartment" : "Across the whole house"}: ${p.rooms
    .map((n, i) => n + " " + names[i])
    .filter((v) => !v.startsWith("0 "))
    .join(", ")}.
Interior design: ${suites[p.style][0]}. ${Object.keys(p.interiors ?? {}).length ? "Overrides by scope (zero-based indices): " + JSON.stringify(Object.fromEntries(Object.entries(p.interiors ?? {}).map(([key, v]) => [key, { ...v, suite: v.suite === undefined ? undefined : suites[v.suite][0] }]))) : ""}
Default hall width ${p.hallWidth ?? 1.35} m, shared corridor target ${p.corridorWidth ?? 1.65} m, adjusted to fit. ${Object.keys(p.plans ?? {}).length ? "Local overrides by zero-based floor-unit, room counts in order " + names.join(", ") + ": " + JSON.stringify(p.plans) : ""}
Reserve a private hall with doors to every room. ${apartment(p.style) ? "Provide shared corridors with a separate entrance into each apartment." : ""} ${accessType(p) !== "none" ? "Align the " + (accessType(p) === "lift" ? "elevator" : "stairs") + " at the southeast landing across floors." : "No stairs or elevator."}
${Object.keys(p.custom ?? {}).length ? "Room template overrides (zero-based floor-unit-type-occurrence, types " + names.join(", ") + ", x east, z south in metres): " + JSON.stringify(p.custom) : ""}
Coordinates in metres from NW corner, east then south. Ground-level added partitions 0.15 m thick × 2.8 m high (rooms are rectangles, ignore measure annotations) ${JSON.stringify(p.drawings)}.
Visible layers exclude ${p.hidden.join(", ") || "none"}. ${sun ? "Warm sunlight" : "Twilight"}. Camera ${angle} (front faces south). ${mesh ? "Include orthographic south, east, west, north, aerial and southwest overview cameras. Preserve dimensions and align all elements to the ground plane." : ""}`;
}
