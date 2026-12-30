import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { designs, names, colors, somali, layout, preset } from "@/lib/designs";
import { calc, fmt } from "@/lib/calc";
import type { Land } from "@/types/land";
type Props = { p: Land; so: boolean; apply: (v: Partial<Land>) => void };
export function Gallery({ p, apply, so }: Props) {
  return (
    <>
      {["Houses", "Apartments"].map((name, i) => (
        <div key={name}>
          <h3>{so ? ["Guryo", "Dabaqyo"][i] : name}</h3>
          <div className="catalog">
            {designs.map(
              (v, j) =>
                Math.floor(j / 4) === i && (
                  <button
                    key={j}
                    aria-pressed={p.style === j}
                    onClick={() =>
                      apply({
                        ...preset(j),
                        hidden: p.hidden.filter((l) => l !== "House"),
                      })
                    }
                  >
                    <img src={"/styles/" + j + ".webp"} alt="" />
                    <b>{v.name}</b>
                    <span>
                      {v.floors} {v.floors === 1 ? "floor" : "floors"}
                    </span>
                  </button>
                ),
            )}
          </div>
        </div>
      ))}
      <p>
        Choose a starting design. This resets floors and room counts. Your land
        and drawings stay in place.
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
      {layout(p, level).map(({ x, z, w, d, type }, i) => {
        const label = (so ? somali : names)[type],
          size = Math.min(
            w / (label.length * 0.64 + 1),
            d * 0.26,
            Math.max(p.length, p.width) / 44,
          );
        return (
          <g key={i}>
            <rect
              x={x}
              y={z}
              width={w}
              height={d}
              fill={colors[type]}
              stroke="#456078"
              strokeWidth=".065"
            />
            <text
              x={x + w / 2}
              y={z + d / 2 - size * 0.12}
              fontSize={size}
              fontWeight="600"
            >
              {label}
            </text>
            <text x={x + w / 2} y={z + d / 2 + size} fontSize={size * 0.82}>
              {fmt(w * d)} m²
            </text>
          </g>
        );
      })}
      {Array.from({ length: p.units - 1 }, (_, i) => (
        <path
          key={i}
          d={`M${c.x + (c.h * (i + 1)) / p.units} ${c.z}v${c.d}`}
          stroke="#183454"
          strokeWidth=".17"
        />
      ))}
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
    <select
      aria-label="View floor"
      value={level}
      onChange={(e) => set(+e.target.value)}
    >
      {Array.from({ length: p.floors }, (_, i) => (
        <option value={i} key={i}>
          {i ? "Floor " + (i + 1) : "Ground floor"}
        </option>
      ))}
    </select>
  );
}
export function Planner({ p, apply, so }: Props) {
  const [draft, update] = useState(p),
    [level, set] = useState(0);
  const apt = p.style >= 4,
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
          step("Homes per floor", draft.units, 1, 4, (units) =>
            update({ ...draft, units }),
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
          {fmt(c.foot / draft.units)} m²{" "}
          {apt ? "per apartment · " + total + " rooms each" : "per floor"}
        </b>
        <p>
          {apt
            ? "Each floor repeats this layout. Thick lines separate homes."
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
