import { RoomAreas } from "./RoomEditor";
import Choice from "@/components/Choice";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  apartment,
  sitePreset,
  floorPlan,
  accessType,
  roomCounts,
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
                        interiors: {},
                        custom: {},
                        plans: {},
                        access: undefined,
                        hallWidth: undefined,
                        corridorWidth: undefined,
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
  return (
    <g pointerEvents="none">
      <RoomAreas p={p} level={level} so={so} preview />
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
export function Planner({
  p,
  apply,
  so,
  initialLevel,
  go,
}: Props & { initialLevel: number; go: (n: number) => void }) {
  const [draft, update] = useState(p),
    [level, set] = useState(initialLevel),
    [selected, scope] = useState(-1);
  const apt = apartment(p.style),
    c = calc(draft),
    unit = Math.min(selected, draft.units - 1),
    key = level + "-" + unit,
    local = unit >= 0,
    counts = local ? roomCounts(draft, level, unit) : draft.rooms,
    hall = draft.plans?.[key]?.hallWidth ?? draft.hallWidth ?? 1.35,
    plan = floorPlan(draft, level),
    net = plan.cells
      .filter((r) => !local || r.unit === unit)
      .reduce((sum, r) => sum + r.w * r.d, 0),
    total = counts.reduce((a, b) => a + b, 0);
  function patch(v: { rooms?: number[]; hallWidth?: number }) {
    if (!local) update({ ...draft, ...v });
    else
      update({
        ...draft,
        plans: { ...draft.plans, [key]: { ...draft.plans?.[key], ...v } },
      });
  }
  function widthControl(
    label: string,
    n: number,
    onChange: (v: number) => void,
  ) {
    return (
      <label>
        {label}
        <b>{fmt(n)} m</b>
        <input
          aria-label={label}
          type="range"
          min=".8"
          max="3"
          step=".05"
          value={n}
          onChange={(e) => onChange(+e.target.value)}
        />
      </label>
    );
  }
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
        <b>{so ? "Qorshaha gudaha" : "Interior layout"}</b>
        <div className="flex items-center justify-between">
          <label>Editing</label>
          <Level p={draft} level={level} set={set} />
        </div>
        <Choice
          wide
          label="Edit layout for"
          index={unit + 1}
          change={(n) => scope(n - 1)}
          options={[
            apt ? "Default for all apartments" : "Whole house",
            ...Array.from(
              { length: draft.units },
              (_, i) =>
                (apt
                  ? "Apartment " + String.fromCharCode(65 + i) + " · "
                  : "") +
                "Floor " +
                (level + 1) +
                (draft.plans?.[level + "-" + i] ? " · Custom" : ""),
            ),
          ]}
        />
        {local && draft.plans?.[key] && (
          <button
            onClick={() => {
              const plans = { ...draft.plans };
              delete plans[key];
              update({ ...draft, plans });
            }}
          >
            Use default layout
          </button>
        )}
        {!local && Object.keys(draft.plans ?? {}).length > 0 && (
          <p>Custom layouts keep their own settings.</p>
        )}
        {apt &&
          !local &&
          step(
            "Homes per floor",
            draft.units,
            draft.style === 8 ? Math.min(3, draft.units) : 1,
            draft.style === 8 ? 18 : 4,
            (units) => update({ ...draft, units }),
          )}
        {counts.map((n, i) =>
          step(
            (so ? somali : names)[i],
            n,
            0,
            10,
            (v) =>
              patch({
                rooms: counts.map((m, j) => (i === j ? v : m)),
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
          <span>Floor {level + 1}</span>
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
          {fmt(net / (local ? 1 : draft.units))} m²{" "}
          {local
            ? "in selected rooms"
            : apt
              ? "average room area per apartment"
              : "in rooms on this floor"}
        </b>
        {widthControl("Hall width", hall, (hallWidth) => patch({ hallWidth }))}
        <b>Building settings</b>
        {draft.floors > 1 && (
          <>
            <label>Between floors</label>
            <Choice
              wide
              label="Between floors"
              options={["Stairs", "Elevator", "None"]}
              index={["stairs", "lift", "none"].indexOf(accessType(draft))}
              change={(i) =>
                update({
                  ...draft,
                  access: (["stairs", "lift", "none"] as const)[i],
                })
              }
            />
          </>
        )}
        {(apt || accessType(draft) !== "none") &&
          widthControl(
            "Shared corridor width",
            draft.corridorWidth ?? 1.65,
            (corridorWidth) => update({ ...draft, corridorWidth }),
          )}
        <p>
          Widths adjust to fit. Room totals exclude passages. Tap a room in 2D
          to adjust its door.
        </p>
        {draft.floors > 1 && accessType(draft) === "none" && (
          <p>
            Use the floor menu to switch levels. No vertical route is drawn.
          </p>
        )}
        {plan.cells.some((r) => r.w * r.d < 8) && (
          <p style={{ color: "#a14e10" }}>
            Space is tight. Try fewer rooms or a larger footprint.
          </p>
        )}
        <button
          className="primary"
          disabled={!total}
          onClick={() => {
            go(level);
            apply({
              plans: draft.plans,
              access: draft.access,
              hallWidth: draft.hallWidth,
              corridorWidth: draft.corridorWidth,
              rooms: draft.rooms,
              units: draft.units,
              hidden: draft.hidden.filter(
                (l) => l !== "House" && l !== "Rooms",
              ),
            });
          }}
        >
          Show my 2D plan
        </button>
      </div>
    </div>
  );
}
