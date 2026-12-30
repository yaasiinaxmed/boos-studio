import { useRef, useState, useEffect } from "react";
import { colors, balanceRoom } from "@/lib/designs";
import { floorRooms } from "@/lib/spaces";
import { Fixture, PassageAreas, Openings } from "./Blueprint";
import { fmt } from "@/lib/calc";
import type { Land, RoomEdit, Point } from "@/types/land";
import { Trash2, X } from "lucide-react";

export type Area = {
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
  colored = false,
}: {
  p: Land;
  level: number;
  so: boolean;
  preview?: boolean;
  colored?: boolean;
}) {
  const spaces = floorRooms(p, level, so).filter((r) =>
    r.type === -1
      ? !preview && !p.hidden.includes("Drawings")
      : preview || (!p.hidden.includes("Rooms") && !p.hidden.includes("House")),
  );
  return (
    <>
      <PassageAreas spaces={spaces} />
      {spaces
        .filter((r) => !r.kind)
        .map((r) => {
          const { x, z, w, d, key, name, color } = r,
            index = r.type === -1 ? Number(key.slice(7)) : undefined;
          const paint =
            colored || index !== undefined || p.custom?.[key]?.color
              ? color
              : "#ffffff";
          const size = Math.min(
            w / (Math.max(8, name.length) * 0.66 + 1),
            d * 0.19,
            Math.max(p.length, p.width) / 44,
          );
          const rgb = paint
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
                fill={paint}
                stroke={index === undefined ? "#181e25" : "#175ac6"}
                strokeWidth={index === undefined ? ".14" : ".1"}
              />
              <Fixture r={r} />
              <text
                stroke={paint}
                paintOrder="stroke"
                strokeWidth={size * 0.17}
                x={x + w / 2}
                y={z + d / 2 - size * 0.12}
                fontSize={size}
                fontWeight="600"
              >
                {name}
              </text>
              <text
                stroke={paint}
                paintOrder="stroke"
                strokeWidth={size * 0.12}
                x={x + w / 2}
                y={z + d / 2 + size}
                fontSize={Math.min(size * 0.8, w / 16)}
              >
                {fmt(w)} × {fmt(d)} m
              </text>
              <text
                stroke={paint}
                paintOrder="stroke"
                strokeWidth={size * 0.12}
                x={x + w / 2}
                y={z + d / 2 + size * 1.94}
                fontSize={size * 0.76}
              >
                {fmt(w * d)} m²
              </text>
            </g>
          );
        })}
      <Openings spaces={spaces} />
    </>
  );
}

export function roomPatch(
  p: Land,
  area: Area,
  patch: RoomEdit,
  balanced = false,
): Partial<Land> {
  const { key, index } = area;
  if (index === undefined) {
    const resized =
      balanced && (patch.w != null || patch.d != null)
        ? balanceRoom(p, key, patch.w ?? area.w, patch.d ?? area.d)
        : undefined;
    const custom = { ...(resized?.custom ?? p.custom) };
    const changes = resized
      ? {
          name: patch.name,
          color: patch.color,
          doorWidth: patch.doorWidth,
          doorPosition: patch.doorPosition,
        }
      : patch;
    custom[key] = { ...custom[key], ...changes };
    return { custom };
  }
  if (patch.removed)
    return { drawings: p.drawings.filter((_, i) => i !== index) };
  const v = { ...area, ...patch };
  return {
    drawings: p.drawings.map((drawing, i) =>
      i === index
        ? {
            ...drawing,
            name: v.name,
            color: v.color,
            a: [v.x, v.z],
            b: [v.x + v.w, v.z + v.d],
          }
        : drawing,
    ),
  };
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
  function update(area: Area, patch: RoomEdit, balanced = false) {
    edit(roomPatch(p, area, patch, balanced));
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
        p={p}
        save={(v, b) => update(selected, v, b)}
        close={() => select(undefined)}
      />
    ),
  };
}
export function RoomDialog({
  p,
  area,
  save,
  close,
}: {
  p: Land;
  area: Area;
  save: (v: RoomEdit, balanced?: boolean) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const available =
    area.index === undefined
      ? balanceRoom(p, area.key, area.w, area.d)
      : undefined;
  const [balanced, toggle] = useState(
    !!available && (available.horizontal || available.vertical),
  );
  const [values, setValues] = useState<
    Partial<Record<"x" | "z" | "w" | "d", string>>
  >({});
  const value = (key: "x" | "z" | "w" | "d") =>
    values[key] === undefined ? area[key] : Number(values[key]);
  const w = value("w"),
    d = value("d"),
    x = value("x"),
    z = value("z");
  function input(
    key: "x" | "z" | "w" | "d",
    label: string,
    max: number,
    locked = false,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          required
          step="any"
          disabled={locked}
          min={
            key === "x" || key === "z"
              ? 0
              : Math.min(0.1, fmt(area[key]) || area[key])
          }
          max={
            values[key] === undefined
              ? Math.max(max, fmt(area[key]))
              : max + 1e-9
          }
          value={values[key] ?? (fmt(area[key]) || area[key])}
          onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        />
      </label>
    );
  }
  const [doorWidth, setDoor] = useState(
    p.custom?.[area.key]?.doorWidth ?? 1.02,
  );
  const [doorPosition, slide] = useState(
    p.custom?.[area.key]?.doorPosition ?? 0.5,
  );
  const [color, pick] = useState(area.color);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} onCancel={close} className="roomDialog">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(
            {
              name: String(new FormData(e.currentTarget).get("name")).trim(),
              color,
              ...(area.index === undefined ? { doorWidth, doorPosition } : {}),
              ...(values.w !== undefined ? { w } : {}),
              ...(values.d !== undefined ? { d } : {}),
              ...(!balanced && values.x !== undefined ? { x } : {}),
              ...(!balanced && values.z !== undefined ? { z } : {}),
            },
            balanced,
          );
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
        {available && (available.horizontal || available.vertical) && (
          <label className="balance">
            <input
              type="checkbox"
              checked={balanced}
              onChange={(e) => {
                toggle(e.target.checked);
                setValues({});
              }}
            />
            Balance nearby rooms
          </label>
        )}
        <div className="pair">
          {input(
            "w",
            "Room width (m)",
            balanced && available ? available.width - 0.05 : p.length - x,
            balanced && !available?.horizontal,
          )}
          {input(
            "d",
            "Room depth (m)",
            balanced && available ? available.depth - 0.05 : p.width - z,
            balanced && !available?.vertical,
          )}
        </div>
        {balanced ? (
          <p>
            Width moves the hall. Depth adjusts rooms on the same side. Turn off
            balance for free placement.
          </p>
        ) : (
          <>
            <div className="pair">
              {input("x", "From west (m)", p.length - w)}
              {input("z", "From north (m)", p.width - d)}
            </div>
            <p>Free placement may overlap rooms or block access to the hall.</p>
          </>
        )}
        {area.index === undefined && (
          <>
            <label>
              Door width<b>{fmt(Math.min(d * 0.8, doorWidth))} m</b>
              <input
                aria-label="Door width"
                type="range"
                min=".6"
                max="2"
                step=".01"
                value={doorWidth}
                onChange={(e) => setDoor(+e.target.value)}
              />
            </label>
            <label>
              Door position along hall<b>{Math.round(doorPosition * 100)}%</b>
              <input
                aria-label="Door position along hall"
                type="range"
                min="0"
                max="1"
                step=".01"
                value={doorPosition}
                onChange={(e) => slide(+e.target.value)}
              />
            </label>
          </>
        )}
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
          {fmt(w)} × {fmt(d)} m · {fmt(w * d)} m²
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
