import { useState } from "react";
import { X } from "lucide-react";
import { decor, suites, furnishing, type Decor } from "@/lib/decor";
import type { Space } from "@/lib/spaces";
import type { Land } from "@/types/land";
import Choice from "./Choice";

export default function InteriorPanel({
  p,
  room,
  level,
  edit,
  close,
  so,
}: {
  p: Land;
  room: Space;
  level: number;
  edit: (v: Partial<Land>) => void;
  close: () => void;
  so: boolean;
}) {
  const scopes = [
    ...(room.type >= 0 ? [[room.key, so ? "Qolkan" : "This room"]] : []),
    ...(p.units > 1 && room.unit >= 0
      ? [
          [
            "unit-" + level + "-" + room.unit,
            "Apartment " +
              String.fromCharCode(65 + room.unit) +
              " · " +
              (level + 1),
          ],
        ]
      : []),
    ["floor-" + level, so ? "Dabaqan" : "This floor"],
    ["all", so ? "Dhismaha oo dhan" : "Whole building"],
  ];
  const [scope, set] = useState(0);
  const [id] = scopes[scope],
    current = p.interiors?.[id];
  const roomOnly = id === room.key;
  const v = decor(
    p,
    id === "all" ? -1 : level,
    roomOnly || id.startsWith("unit-") ? room.unit : -3,
    roomOnly ? id : "",
    room.type,
  );
  function apply(change?: Decor) {
    const interiors = { ...p.interiors };
    if (change) interiors[id] = change;
    else delete interiors[id];
    edit({ interiors });
  }
  const floors = ["Oak", "Tile", "Stone"] as const;
  return (
    <section className="decorPanel" aria-label="Interior design">
      <div className="flex items-center justify-between">
        <strong>{so ? "Naqshadda gudaha" : "Interior design"}</strong>
        <button aria-label="Close interior design" onClick={close}>
          <X />
        </button>
      </div>
      <label>Apply to</label>
      <Choice
        wide
        label="Apply to"
        options={scopes.map((s) => s[1])}
        index={scope}
        change={set}
      />
      <label>Interior style</label>
      <Choice
        wide
        label="Interior style"
        options={suites.map((s) => s[0])}
        index={v.suite}
        change={(suite) => apply({ suite })}
      />
      {roomOnly && (
        <>
          <label>Furniture</label>
          <Choice
            wide
            label="Furniture"
            options={furnishing}
            index={furnishing.indexOf(v.furniture)}
            change={(i) => apply({ ...current, furniture: furnishing[i] })}
          />
        </>
      )}
      <label>Flooring</label>
      <Choice
        wide
        label="Flooring"
        options={floors}
        index={floors.indexOf(v.floor)}
        change={(i) => apply({ ...current, floor: floors[i] })}
      />
      <div className="paletteGrid">
        {(["wall", "floorColor", "fabric", "wood"] as const).map((key, i) => (
          <label key={key}>
            <input
              type="color"
              aria-label={"Interior " + key}
              value={v[key]}
              onChange={(e) => apply({ ...current, [key]: e.target.value })}
            />
            {["Walls", "Floor", "Fabric", "Wood"][i]}
          </label>
        ))}
      </div>
      {!roomOnly && <p>Individual room settings take priority.</p>}
      <button disabled={!current} onClick={() => apply()}>
        Reset selection
      </button>
    </section>
  );
}
