import type { Land } from "@/types/land";

export const suites = [
  [
    "Modern oak",
    "loft",
    "Oak",
    "#f0ece3",
    "#bc8c60",
    "#31645e",
    "#86512e",
    "#bf9054",
  ],
  [
    "City sand",
    "classic",
    "Tile",
    "#fff2dd",
    "#dfc8aa",
    "#a64f37",
    "#684634",
    "#ac805a",
  ],
  [
    "Garden sage",
    "classic",
    "Oak",
    "#f2efe0",
    "#bf9972",
    "#48634b",
    "#7e5033",
    "#c79e60",
  ],
  [
    "Coastal blue",
    "loft",
    "Stone",
    "#eef7f8",
    "#cedbdc",
    "#287e92",
    "#b38b63",
    "#ad8654",
  ],
  [
    "Courtyard clay",
    "majlis",
    "Tile",
    "#f2ddce",
    "#d3ad96",
    "#893f2f",
    "#593227",
    "#b78448",
  ],
  [
    "Ocean pearl",
    "loft",
    "Stone",
    "#eef6fc",
    "#dadfe5",
    "#245478",
    "#8b6949",
    "#adb7be",
  ],
  [
    "Terrace linen",
    "classic",
    "Oak",
    "#f9f0dc",
    "#ac805c",
    "#ae6841",
    "#58392b",
    "#b29463",
  ],
  [
    "Skyline graphite",
    "loft",
    "Tile",
    "#e7eaed",
    "#99a1a9",
    "#373a4a",
    "#424954",
    "#d59656",
  ],
  [
    "Dahab penthouse",
    "sky",
    "Stone",
    "#e6eff6",
    "#d1dce5",
    "#174765",
    "#213649",
    "#ba9552",
  ],
  [
    "Cadani rose",
    "loft",
    "Stone",
    "#f9eeea",
    "#d4cbca",
    "#922f35",
    "#52332f",
    "#ad8051",
  ],
  [
    "Palm teak",
    "loft",
    "Oak",
    "#f4ede3",
    "#bf9065",
    "#587866",
    "#7c4726",
    "#b89260",
  ],
  [
    "Villa Somalia salon",
    "majlis",
    "Oak",
    "#f4e3c3",
    "#97603e",
    "#166157",
    "#43231b",
    "#d7ab55",
  ],
] as const;
export const furnishing = [
  "Living room",
  "Majlis",
  "Bedroom",
  "Dining room",
  "Office",
  "Kitchen",
  "Bathroom",
  "Laundry",
  "Empty",
  "Media lounge",
] as const;
export type Decor = {
  suite?: number;
  floor?: "Oak" | "Tile" | "Stone";
  wall?: string;
  floorColor?: string;
  fabric?: string;
  wood?: string;
  furniture?: (typeof furnishing)[number];
};
export function decor(
  p: Land,
  level: number,
  unit: number,
  key: string,
  type: number,
) {
  let overrides: Decor = {};
  for (const id of [
    "all",
    "floor-" + level,
    "unit-" + level + "-" + unit,
    key,
  ]) {
    const choice = p.interiors?.[id];
    if (!choice) continue;
    overrides =
      choice.suite !== undefined ? choice : { ...overrides, ...choice };
  }
  const suite = overrides.suite ?? p.style;
  const [name, look, floor, wall, floorColor, fabric, wood, metal] =
    suites[suite];
  const living =
    look === "majlis"
      ? "Majlis"
      : look === "sky"
        ? "Media lounge"
        : "Living room";
  const defaults: NonNullable<Decor["furniture"]>[] = [
    "Bedroom",
    "Bathroom",
    "Kitchen",
    living,
    "Dining room",
    "Office",
    "Bedroom",
    "Laundry",
  ];
  const furniture = defaults[type] ?? "Empty";
  return {
    name,
    look,
    floor,
    wall,
    floorColor,
    fabric,
    wood,
    metal,
    furniture,
    ...overrides,
    suite,
  };
}
