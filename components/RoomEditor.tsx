import { useRef, useState, useEffect } from "react";
import { colors, names, somali, layout } from "@/lib/designs";
import { fmt } from "@/lib/calc";
import type { Land, RoomEdit, Point } from "@/types/land";
import { Trash2, X } from "lucide-react";

type Area = {
  x: number;
  z: number;
  w: number;
  d: number;
  key: string;
  name: string;
  color: string;
  index?: number;
};
export function RoomAreas({
  p,
  level,
  so,
  preview = false,
}: {
  p: Land;
  level: number;
  so: boolean;
  preview?: boolean;
}) {
  const areas: Area[] = [];
  if (preview || (!p.hidden.includes("Rooms") && !p.hidden.includes("House"))) {
    for (const cell of layout(p, level)) {
      const { type, key } = cell;
      areas.push({
        ...cell,
        name: p.custom?.[key]?.name || (so ? somali : names)[type],
        color: p.custom?.[key]?.color || colors[type],
      });
    }
  }
  if (!preview && !p.hidden.includes("Drawings"))
    p.drawings.forEach(({ kind, a, b, name, color }, index) => {
      if (kind === "Room")
        areas.push({
          x: Math.min(a[0], b[0]),
          z: Math.min(a[1], b[1]),
          w: Math.abs(a[0] - b[0]),
          d: Math.abs(a[1] - b[1]),
          key: "manual-" + index,
          index,
          name: name || (so ? "Qol" : "Room"),
          color: color || colors[0],
        });
    });
  return (
    <>
      {areas.map(({ x, z, w, d, key, name, color, index }) => {
        const size = Math.min(
          w / (Math.max(8, name.length) * 0.66 + 1),
          d * 0.3,
          Math.max(p.length, p.width) / 44,
        );
        const rgb = color
          .slice(1)
          .match(/../g)!
          .map((v) => parseInt(v, 16));
        return (
          <g
            key={key}
            data-room={key}
            data-name={name}
            data-color={color}
            data-index={index}
            data-x={x}
            data-z={z}
            data-w={w}
            data-d={d}
            fill={
              rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 < 145
                ? "white"
                : "#183452"
            }
          >
            <rect
              x={x}
              y={z}
              width={w}
              height={d}
              fill={color}
              stroke={index === undefined ? "#456078" : "#175ac6"}
              strokeWidth={index === undefined ? ".065" : ".1"}
            />
            <text
              x={x + w / 2}
              y={z + d / 2 - size * 0.12}
              fontSize={size}
              fontWeight="600"
            >
              {name}
            </text>
            <text x={x + w / 2} y={z + d / 2 + size} fontSize={size * 0.82}>
              {fmt(w * d)} m²
            </text>
          </g>
        );
      })}
    </>
  );
}

export function useRoomEditor(
  p: Land,
  edit: (patch: Partial<Land>) => void,
  point: (e: React.PointerEvent<SVGSVGElement>) => Point,
) {
  const drag = useRef<{
    node: SVGGElement;
    area: Area;
    start: Point;
    id: number;
  } | null>(null);
  const [selected, select] = useState<Area>();
  function update(area: Area, patch: RoomEdit) {
    const { key, index, w, d } = area;
    if (index === undefined)
      edit({
        custom: { ...p.custom, [key]: { ...p.custom?.[key], ...patch } },
      });
    else if (patch.removed)
      edit({ drawings: p.drawings.filter((_, i) => i !== index) });
    else
      edit({
        drawings: p.drawings.map((v, i) =>
          i !== index
            ? v
            : patch.x !== undefined && patch.z !== undefined
              ? { ...v, a: [patch.x, patch.z], b: [patch.x + w, patch.z + d] }
              : { ...v, ...patch },
        ),
      });
    select(undefined);
  }
  function begin(e: React.PointerEvent<SVGSVGElement>, erase: boolean) {
    const node = (e.target as Element).closest<SVGGElement>("[data-room]");
    if (!node || !e.isPrimary) return;
    const a = node.dataset;
    const area = {
      key: a.room!,
      name: a.name!,
      color: a.color!,
      index: a.index === undefined ? undefined : Number(a.index),
      x: Number(a.x),
      z: Number(a.z),
      w: Number(a.w),
      d: Number(a.d),
    };
    if (erase) return update(area, { removed: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { node, area, start: point(e), id: e.pointerId };
  }
  function shift(e: React.PointerEvent<SVGSVGElement>, stop = false) {
    const active = drag.current;
    if (!active || active.id !== e.pointerId) return;
    const { area, node, start } = active,
      [u, v] = point(e);
    const x = Math.max(0, Math.min(p.length - area.w, area.x + (u - start[0]))),
      z = Math.max(0, Math.min(p.width - area.d, area.z + (v - start[1])));
    if (!stop) {
      node.setAttribute("transform", `translate(${x - area.x} ${z - area.z})`);
      return;
    }
    cancel();
    if (Math.abs(x - area.x) + Math.abs(z - area.z) < 0.001) select(area);
    else update(area, { x, z });
  }
  function cancel() {
    drag.current?.node.removeAttribute("transform");
    drag.current = null;
  }
  return {
    begin,
    shift,
    cancel,
    editor: selected && (
      <RoomDialog
        area={selected}
        save={(v) => update(selected, v)}
        close={() => select(undefined)}
      />
    ),
  };
}
function RoomDialog({
  area,
  save,
  close,
}: {
  area: Area;
  save: (v: RoomEdit) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [color, pick] = useState(area.color);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} onCancel={close} className="roomDialog">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({
            name: String(new FormData(e.currentTarget).get("name")).trim(),
            color,
          });
        }}
      >
        <h2>
          Edit room
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </h2>
        <label>
          Room name
          <input
            autoFocus
            name="name"
            maxLength={40}
            defaultValue={area.name}
          />
        </label>
        <label>Room color</label>
        <div className="swatches">
          {colors.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={"Use " + c}
              aria-pressed={c === color}
              style={{ background: c }}
              onClick={() => pick(c)}
            />
          ))}
          <input
            type="color"
            aria-label="Custom color"
            value={color}
            onChange={(e) => pick(e.target.value)}
          />
        </div>
        <p>
          {fmt(area.w)} × {fmt(area.d)} m · {fmt(area.w * area.d)} m²
        </p>
        <div className="flex justify-between">
          <button type="button" onClick={() => save({ removed: true })}>
            <Trash2 />
            Delete room
          </button>
          <button className="primary">Save room</button>
        </div>
      </form>
    </dialog>
  );
}
