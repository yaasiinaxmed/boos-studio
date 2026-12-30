import { RoomAreas } from "./RoomEditor";
import Choice from "@/components/Choice";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  apartment,
  sitePreset,
  unitBox,
  designs,
  names,
  colors,
  somali,
  preset,
} from "@/lib/designs";
import { calc, fmt } from "@/lib/calc";
import type { Land } from "@/types/land";
type Props = { p: Land; so: boolean; apply: (v: Partial<Land>) => void };
export function Gallery({ p, apply, so }: Props) {
  return (
    <>
      {["Houses", "Apartments", "Towers"].map((name, i) => (
        <div key={name}>
          <h3>{so ? ["Guryo", "Dabaqyo", "Daaro"][i] : name}</h3>
          <div className="catalog">
            {designs.map(
              (v, j) =>
                (j >= 10 ? 0 : Math.floor(j / 4)) === i && (
                  <button
                    key={j}
                    aria-pressed={p.style === j}
                    onClick={() =>
                      apply({
                        ...preset(j),
                        ...sitePreset(p, j),
                        finish: {},
                        cladding: j === 11 ? 1 : 0,
                        custom: {},
                        hidden: p.hidden.filter((l) => l !== "House"),
                      })
                    }
                  >
                    <img src={"/styles/" + j + ".webp"} alt="" />
                    <b>{v.name}</b>
                    <span>
                      {v.floors} {v.floors === 1 ? "floor" : "floors"}
                      {j === 8
                        ? " · ~68 × 54 m"
                        : j === 9
                          ? " · ~32 × 24 m"
                          : ""}
                    </span>
                  </button>
                ),
            )}
          </div>
        </div>
      ))}
      <p>
        Choose a starting design. This resets floors and generated room edits.
        Towers use estimated plot sizes. Switching back restores your previous
        plot.
      </p>
    </>
  );
}
export function Rooms({
  p,
  level,
  so,
}: {
  p: Land;
  level: number;
  so: boolean;
}) {
  const c = calc(p);
  return (
    <g pointerEvents="none">
      <RoomAreas p={p} level={level} so={so} preview />
      {p.units > 1 &&
        Array.from({ length: p.units }, (_, i) => {
          const u = unitBox(p, level, i);
          return (
            <rect
              key={i}
              x={u.x}
              y={u.z}
              width={u.w}
              height={u.d}
              fill="none"
              stroke="#183454"
              strokeWidth=".1"
            />
          );
        })}
    </g>
  );
}
export function Level({
  p,
  level,
  set,
}: {
  p: Land;
  level: number;
  set: (i: number) => void;
}) {
  return (
    <Choice
      label="View floor"
      index={level}
      change={set}
      options={Array.from({ length: p.floors }, (_, i) =>
        i ? "Floor " + (i + 1) : "Ground floor",
      )}
    />
  );
}
export function Planner({ p, apply, so }: Props) {
  const [draft, update] = useState(p),
    [level, set] = useState(0);
  const apt = apartment(p.style),
    c = calc(draft),
    total = draft.rooms.reduce((a, b) => a + b, 0);
  function step(
    name: string,
    n: number,
    min: number,
    max: number,
    change: (n: number) => void,
    color?: string,
  ) {
    return (
      <div className="step" key={name}>
        <i style={{ background: color }} />
        {name}
        <button
          aria-label={"Remove " + name}
          disabled={n <= min}
          onClick={() => change(n - 1)}
        >
          <Minus />
        </button>
        <b>{n}</b>
        <button
          aria-label={"Add " + name}
          disabled={n >= max}
          onClick={() => change(n + 1)}
        >
          <Plus />
        </button>
      </div>
    );
  }
  return (
    <div className="planner">
      <div>
        <b>{apt ? "Rooms in each apartment" : "Rooms in the whole house"}</b>
        {apt &&
          step(
            "Homes per floor",
            draft.units,
            draft.style === 8 ? Math.min(3, draft.units) : 1,
            draft.style === 8 ? 18 : 4,
            (units) => update({ ...draft, units }),
          )}
        {draft.rooms.map((n, i) =>
          step(
            (so ? somali : names)[i],
            n,
            0,
            10,
            (v) =>
              update({
                ...draft,
                rooms: draft.rooms.map((m, j) => (i === j ? v : m)),
              }),
            colors[i],
          ),
        )}
      </div>
      <div>
        <div className="flex items-center justify-between">
          <b>
            {apt
              ? draft.units * draft.floors + " apartments"
              : total + " rooms"}
          </b>
          <Level p={draft} level={level} set={set} />
        </div>
        <svg
          viewBox={`${c.x - 0.12} ${c.z - 0.12} ${c.h + 0.24} ${c.d + 0.24}`}
          textAnchor="middle"
          textRendering="geometricPrecision"
          letterSpacing="0"
          fill="#213950"
        >
          <Rooms p={draft} level={level} so={so} />
        </svg>
        <b>
          {fmt(
            (c.foot * (draft.style === 8 && level >= 5 ? 0.75 : 1)) /
              draft.units,
          )}{" "}
          m² {apt ? "per apartment · " + total + " rooms each" : "per floor"}
        </b>
        <p>
          {apt
            ? "Thick lines separate homes. Areas are averages for this floor."
            : "Rooms are spread across floors. Switch floors to see where they go."}{" "}
          Areas are approximate, before walls, stairs and corridors.
        </p>
        {(!total || (!apt && total < draft.floors)) && (
          <p>Add at least one room per floor.</p>
        )}
        {total > 0 &&
          c.foot / draft.units / Math.ceil(total / (apt ? 1 : p.floors)) <
            8 && (
            <p style={{ color: "#a14e10" }}>
              Space is tight. Try fewer rooms or a larger footprint.
            </p>
          )}
        <button
          className="primary"
          disabled={!total || (!apt && total < draft.floors)}
          onClick={() =>
            apply({
              rooms: draft.rooms,
              units: draft.units,
              hidden: draft.hidden.filter(
                (l) => l !== "House" && l !== "Rooms",
              ),
            })
          }
        >
          Show my 2D plan
        </button>
      </div>
    </div>
  );
}
