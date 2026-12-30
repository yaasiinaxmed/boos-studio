import { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, Pencil, ChevronDown, Trash2, X } from "lucide-react";
import { layers, type Land, type Layer, type Point } from "@/types/land";
import { calc, fmt } from "@/lib/calc";
import { layout, colors, names, somali, designs } from "@/lib/designs";
import { RoomDialog, roomPatch, type Area } from "./RoomEditor";
import { Level } from "./Planner";

type Props = {
  p: Land;
  edit: (v: Partial<Land>) => void;
  level: number;
  setLevel: (n: number) => void;
  so: boolean;
};
export function LayerPanel({ p, edit, level, setLevel, so }: Props) {
  const [area, select] = useState<Area>(),
    [line, setLine] = useState<number>();
  const c = calc(p),
    rooms = layout(p, level);
  const facts: Record<Layer, string> = {
    House: designs[p.style].name + " · " + p.floors + " floors",
    Rooms:
      rooms.length +
      " rooms · " +
      fmt(rooms.reduce((a, r) => a + r.w * r.d, 0)) +
      " m²",
    Boundary: c.wallLength
      ? fmt(c.wallLength) + " m wall · " + p.height + " m high"
      : "No separate wall",
    Landscape: fmt(c.area - c.foot) + " m² outside footprint",
    Roads: p.roads.join(" · ") || "No streets",
    Dimensions: p.length + " × " + p.width + " m · " + fmt(c.area) + " m²",
    Drawings: p.drawings.length + " items · site plan",
  };
  function entry(a: Area) {
    return (
      <button key={a.key} className="object" onClick={() => select(a)}>
        <i style={{ background: a.color }} />
        <span>
          {a.name}
          <small>
            {fmt(a.w)} × {fmt(a.d)} m · {fmt(a.w * a.d)} m²
          </small>
        </span>
        <Pencil />
      </button>
    );
  }
  return (
    <section className="inspector">
      {layers.map((l) => (
        <div key={l}>
          <button
            aria-label={l}
            aria-pressed={!p.hidden.includes(l)}
            className="layer"
            onClick={() =>
              edit({
                hidden: p.hidden.includes(l)
                  ? p.hidden.filter((a) => a !== l)
                  : [...p.hidden, l],
              })
            }
          >
            <span>
              {l}
              <small>{facts[l]}</small>
            </span>
            {p.hidden.includes(l) ? <EyeOff /> : <Eye />}
          </button>
          {l === "House" && (
            <details>
              <summary>
                Position & size
                <ChevronDown />
              </summary>
              <p>
                {fmt(c.h)} × {fmt(c.d)} m · {fmt(c.foot)} m²
              </p>
              {(["West", "North"] as const).map((side, i) => {
                const space = i
                  ? p.width - p.gaps.North - p.gaps.South - c.d
                  : p.length - p.gaps.East - p.gaps.West - c.h;
                return (
                  <label key={side}>
                    From {side.toLowerCase()} <b>{fmt(c.clearance[side])} m</b>
                    <input
                      aria-label={"Position from " + side}
                      type="range"
                      min="0"
                      max="100"
                      disabled={space < 0.0001}
                      value={(p.align?.[i] ?? 0.5) * 100}
                      onChange={(e) => {
                        const align: Point = [...(p.align ?? [0.5, 0.5])];
                        align[i] = +e.target.value / 100;
                        edit({ align });
                      }}
                    />
                  </label>
                );
              })}
              <p>
                Position uses the space left after setbacks. Freely placed rooms
                stay at their plot coordinates.
              </p>
              <button onClick={() => edit({ align: [0.5, 0.5] })}>
                Center house
              </button>
            </details>
          )}
          {l === "Rooms" && (
            <details open>
              <summary>
                Edit rooms
                <ChevronDown />
              </summary>
              {p.floors > 1 && <Level p={p} level={level} set={setLevel} />}
              {rooms.map((r) =>
                entry({
                  ...r,
                  name:
                    p.custom?.[r.key]?.name || (so ? somali : names)[r.type],
                  color: p.custom?.[r.key]?.color || colors[r.type],
                }),
              )}
              {Object.keys(p.custom ?? {}).some((key) =>
                key.startsWith(level + "-"),
              ) && (
                <button
                  onClick={() =>
                    edit({
                      custom: Object.fromEntries(
                        Object.entries(p.custom ?? {}).map(([key, v]) => [
                          key,
                          key.startsWith(level + "-")
                            ? { name: v.name, color: v.color }
                            : v,
                        ]),
                      ),
                    })
                  }
                >
                  Restore floor layout
                </button>
              )}
            </details>
          )}
          {l === "Drawings" &&
            p.drawings.map(({ a, b, kind, name, color }, i) =>
              kind === "Room" ? (
                entry({
                  index: i,
                  key: "manual-" + i,
                  x: Math.min(a[0], b[0]),
                  z: Math.min(a[1], b[1]),
                  w: Math.abs(a[0] - b[0]),
                  d: Math.abs(a[1] - b[1]),
                  name: name || "Room",
                  color: color || colors[0],
                })
              ) : (
                <button className="object" key={i} onClick={() => setLine(i)}>
                  <span>
                    {kind} {i + 1}
                    <small>
                      {fmt(Math.hypot(a[0] - b[0], a[1] - b[1]))} m · (
                      {fmt(a[0])}, {fmt(a[1])})
                    </small>
                  </span>
                  <Pencil />
                </button>
              ),
            )}
        </div>
      ))}
      {area && (
        <RoomDialog
          p={p}
          area={area}
          save={(patch, b) => {
            edit(roomPatch(p, area, patch, b));
            select(undefined);
          }}
          close={() => select(undefined)}
        />
      )}
      {line !== undefined && (
        <LineEditor
          p={p}
          i={line}
          edit={edit}
          close={() => setLine(undefined)}
        />
      )}
    </section>
  );
}
export function LineEditor({
  p,
  i,
  edit,
  close,
}: {
  p: Land;
  i: number;
  edit: Props["edit"];
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    v = p.drawings[i];
  const [a, setA] = useState(v.a),
    [b, setB] = useState(v.b);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  return (
    <dialog ref={ref} onCancel={close} className="roomDialog">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          edit({
            drawings: p.drawings.map((d, j) => (j === i ? { ...d, a, b } : d)),
          });
          close();
        }}
      >
        <h2>
          Edit {v.kind.toLowerCase()}
          <button type="button" onClick={close}>
            <X />
          </button>
        </h2>
        <p>Coordinates in metres from the northwest corner.</p>
        {[a, b].map((point, j) => (
          <div className="pair" key={j}>
            {point.map((value, k) => (
              <label key={k}>
                {j ? "End" : "Start"} {k ? "south" : "east"}
                <input
                  required
                  min={0}
                  max={k ? p.width : p.length}
                  type="number"
                  step="any"
                  defaultValue={value}
                  onChange={(e) => {
                    const next: Point = [...point];
                    next[k] = +e.target.value;
                    (j ? setB : setA)(next);
                  }}
                />
              </label>
            ))}
          </div>
        ))}
        <p>Length · {fmt(length)} m</p>
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => {
              edit({ drawings: p.drawings.filter((_, j) => j !== i) });
              close();
            }}
          >
            <Trash2 />
            Delete
          </button>
          <button className="primary" disabled={!length}>
            Save drawing
          </button>
        </div>
      </form>
    </dialog>
  );
}
