import { LineEditor } from "./LayerPanel";
import { useRoomEditor, RoomAreas } from "./RoomEditor";
import { Level } from "./Planner";
import { useState, useRef } from "react";
import { calc, fmt } from "@/lib/calc";
import { sides } from "@/types/land";
import type { Drawing, Land, Point } from "@/types/land";
import {
  MousePointer2,
  BrickWall,
  SquareDashed,
  Ruler,
  Eraser,
} from "lucide-react";
export default function Plan({
  p,
  level,
  setFloor,
  so,
  edit,
}: {
  p: Land;
  level: number;
  setFloor: (v: number) => void;

  so: boolean;
  edit: (patch: Partial<Land>) => void;
}) {
  const [tool, choose] = useState<Drawing["kind"] | "Erase" | "Select">(
      "Select",
    ),
    [start, set] = useState<Point>(),
    [end, move] = useState<Point>();
  const { length: L, width: W, gaps: g } = p,
    c = calc(p),
    k = Math.max(L, W) / 25;
  const point = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const a = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    return [
      Math.min(L, Math.max(0, Math.round(a.x * 4) / 4)),
      Math.min(W, Math.max(0, Math.round(a.y * 4) / 4)),
    ];
  };
  const { begin, shift, cancel, editor } = useRoomEditor(p, edit, point);
  const [line, openLine] = useState<number>();
  const moving = useRef<{
    i: number;
    node: SVGGElement;
    origin: Point;
    pointer: number;
  } | null>(null);
  function release() {
    moving.current?.node.removeAttribute("transform");
    moving.current = null;
    cancel();
  }
  function dragLine(e: React.PointerEvent<SVGSVGElement>, finish = false) {
    const active = moving.current;
    if (!active || e.pointerId !== active.pointer) return;
    const { i, node, origin } = active,
      { a, b } = p.drawings[i];
    const q = point(e);
    const dx = Math.max(
      -Math.min(a[0], b[0]),
      Math.min(L - Math.max(a[0], b[0]), q[0] - origin[0]),
    );
    const dz = Math.max(
      -Math.min(a[1], b[1]),
      Math.min(W - Math.max(a[1], b[1]), q[1] - origin[1]),
    );
    if (!finish) {
      node.setAttribute("transform", `translate(${dx} ${dz})`);
      return;
    }
    release();
    if (!dx && !dz) openLine(i);
    else
      edit({
        drawings: p.drawings.map((drawing, j) =>
          i !== j
            ? drawing
            : {
                ...drawing,
                a: [a[0] + dx, a[1] + dz],
                b: [b[0] + dx, b[1] + dz],
              },
        ),
      });
  }
  const [colored, tint] = useState(false);
  const dims = !p.hidden.includes("Dimensions");
  const lot = (
    <rect
      width={L}
      height={W}
      fill={p.hidden.includes("Landscape") ? "#fff" : "#f0f6e8"}
      stroke="#2466e0"
      strokeWidth={0.1 * k}
    />
  );
  return (
    <>
      {!p.hidden.includes("Rooms") && (
        <div className="float floor">
          {p.floors > 1 && <Level p={p} level={level} set={setFloor} />}
          <button
            aria-pressed={colored}
            className={colored ? "active" : ""}
            onClick={() => tint(!colored)}
          >
            {so ? "Midab" : "Colors"}
          </button>
        </div>
      )}
      {editor}
      {line !== undefined && (
        <LineEditor
          p={p}
          edit={edit}
          i={line}
          close={() => openLine(undefined)}
        />
      )}
      <svg
        letterSpacing="0"
        textRendering="geometricPrecision"
        className="plan"
        data-tool={tool}
        style={{ cursor: tool === "Select" ? "default" : "crosshair" }}
        viewBox={`${-4 * k} ${-4 * k} ${L + 8 * k} ${W + 8 * k}`}
        fontSize={0.69 * k}
        textAnchor="middle"
        fill="#233a53"
        onPointerMove={(e) => {
          if (moving.current) dragLine(e);
          else if (tool === "Select") shift(e);
          else if (start) move(point(e));
        }}
        onPointerUp={(e) =>
          moving.current ? dragLine(e, true) : shift(e, true)
        }
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerDown={(e) => {
          const node = (e.target as Element).closest<SVGGElement>(
            "[data-line]",
          );
          if (tool === "Select" && node && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId);
            moving.current = {
              node,
              i: Number(node.dataset.line),
              origin: point(e),
              pointer: e.pointerId,
            };
            return;
          }
          if (tool === "Select" || tool === "Erase")
            return begin(e, tool === "Erase");
          const b = point(e);
          if (!start) {
            set(b);
            move(b);
            return;
          }
          if (
            start.join() === b.join() ||
            (tool === "Room" && (start[0] === b[0] || start[1] === b[1]))
          )
            return;
          edit({
            drawings: [...p.drawings, { kind: tool, a: start, b }],
            hidden: p.hidden.filter((l) => l !== "Drawings"),
          });
          set(undefined);
        }}
      >
        {!p.hidden.includes("Roads") &&
          p.roads.map((s) => {
            const hz = s === "North" || s === "South",
              r = k * 1.6;
            return (
              <g
                key={s}
                transform={
                  hz
                    ? `translate(${L / 2} ${s === "North" ? -r / 2 : W + r / 2})`
                    : `translate(${s === "West" ? -r / 2 : L + r / 2} ${W / 2}) rotate(-90)`
                }
              >
                <rect
                  x={-2 * (hz ? L : W)}
                  width={4 * (hz ? L : W)}
                  y={-r / 2}
                  height={r}
                  fill="#cbd4de"
                />
                <text dy=".35em">{s} road</text>
              </g>
            );
          })}
        {lot}
        <defs>
          <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M0 1V0H1" stroke="#92a69a" strokeWidth=".04" fill="none" />
          </pattern>
        </defs>
        <rect width={L} height={W} fill="url(#grid)" />
        {!p.hidden.includes("Boundary") &&
          c.walls.map((side) => (
            <path
              key={side}
              d={
                {
                  North: "M0 0h" + L,
                  West: "M0 0v" + W,
                  South: "M0 " + W + "h" + L,
                  East: "M" + L + " 0v" + W,
                }[side]
              }
              stroke="#304760"
              strokeWidth=".2"
            />
          ))}
        {c.gate && !p.hidden.includes("Boundary") && (
          <g
            transform={
              {
                South: "translate(3 " + W + ") rotate(180)",
                North: "translate(3 0)",
                West: "translate(0 3) rotate(-90)",
                East: "translate(" + L + " 3) rotate(90)",
              }[c.gate]
            }
          >
            <rect
              x="-1.55"
              y="0"
              width="3.1"
              height={Math.min(c.clearance[c.gate], 5)}
              fill="#d8e0ea"
              stroke="#7890a4"
              strokeWidth=".05"
            />
            <path d="M-1.8 0h3.6" stroke="#ab6939" strokeWidth=".25" />
            {c.clearance[c.gate] >= 5 && (
              <text
                y="2.8"
                transform={c.gate === "South" ? "rotate(180 0 2.5)" : undefined}
                fontSize=".72"
              >
                P
              </text>
            )}
          </g>
        )}
        {!p.hidden.includes("House") && (
          <>
            <rect
              x={c.x}
              y={c.z}
              width={c.h}
              height={c.d}
              stroke="#24476c"
              strokeWidth=".18"
              fill="#fff"
              fillOpacity=".68"
            />
            {p.hidden.includes("Rooms") && (
              <text
                x={c.x + c.h / 2}
                y={c.z + c.d / 2}
                fontSize={Math.min(k * 0.7, c.h / 12, c.d / 2)}
              >
                {fmt(c.h)} × {fmt(c.d)} m
              </text>
            )}
          </>
        )}
        {dims && (
          <g pointerEvents="none">
            <>
              <rect
                x={g.West}
                y={g.North}
                width={L - g.East - g.West}
                height={W - g.North - g.South}
                stroke="#d99238"
                strokeDasharray=".3 .2"
                fill="none"
                strokeWidth=".09"
              />
              <text x={L / 2} y={-2.25 * k}>
                {L} m
              </text>
              <text transform={`translate(${-2.3 * k} ${W / 2}) rotate(-90)`}>
                {W} m
              </text>
              {sides
                .map((side) => [side, c.clearance[side]] as const)
                .map(([s, v], i) => (
                  <text
                    key={s}
                    fontSize={Math.min(0.65 * k, v * 0.72)}
                    transform={
                      [
                        `translate(${L / 2} ${v / 2})`,
                        `translate(${L - v / 2} ${W / 2}) rotate(-90)`,
                        `translate(${L / 2} ${W - v / 2})`,
                        `translate(${v / 2} ${W / 2}) rotate(-90)`,
                      ][i]
                    }
                    dy=".35em"
                  >
                    {i === 2 ? "Yard · " : ""}
                    {fmt(v)} m
                  </text>
                ))}
            </>
          </g>
        )}
        {p.style === 8 && level >= 5 && !p.hidden.includes("House") && (
          <g>
            <rect
              x={c.x}
              y={c.z + c.d / 2}
              width={c.h / 2}
              height={c.d / 2}
              fill="#d9e9ce"
            />
            <text x={c.x + c.h / 4} y={c.z + c.d * 0.75}>
              Terrace void
            </text>
          </g>
        )}
        <RoomAreas colored={colored} p={p} level={level} so={so} />
        {!p.hidden.includes("Drawings") &&
          [
            ...p.drawings,
            ...(start && end && tool !== "Erase" && tool !== "Select"
              ? [{ a: start, b: end, kind: tool }]
              : []),
          ].map(({ a: [x, y], b: [u, v], kind }, i) =>
            kind === "Room" && i < p.drawings.length ? null : (
              <g
                key={i}
                data-line={i}
                onPointerDown={() => {
                  if (tool === "Erase")
                    edit({ drawings: p.drawings.filter((_, j) => j !== i) });
                }}
                stroke={kind === "Measure" ? "#cb5616" : "#175ac6"}
                strokeWidth={kind === "Measure" ? 0.09 : 0.15}
                fill="#5397ff33"
              >
                {kind === "Room" ? (
                  <rect
                    x={Math.min(x, u)}
                    y={Math.min(y, v)}
                    width={Math.abs(x - u)}
                    height={Math.abs(y - v)}
                  />
                ) : (
                  <>
                    <line
                      x1={x}
                      y1={y}
                      x2={u}
                      y2={v}
                      stroke="transparent"
                      strokeWidth={0.48 * k}
                    />
                    <line x1={x} y1={y} x2={u} y2={v} />
                  </>
                )}
                <text
                  stroke="white"
                  strokeWidth={0.15 * k}
                  paintOrder="stroke"
                  fill="#144480"
                  x={(x + u) / 2}
                  y={(y + v) / 2 - 0.2}
                >
                  {kind === "Room"
                    ? fmt(Math.abs((u - x) * (v - y))) + " m²"
                    : fmt(Math.hypot(x - u, y - v)) + " m"}
                </text>
              </g>
            ),
          )}
      </svg>
      <div className="builder">
        <div className="float">
          {(
            [
              ["Select", MousePointer2],
              ["Wall", BrickWall],
              ["Room", SquareDashed],
              ["Measure", Ruler],
              ["Erase", Eraser],
            ] as const
          ).map(([s, I]) => (
            <button
              key={s}
              className={s === tool ? "active" : ""}
              onClick={() => {
                choose(s);
                set(undefined);
              }}
            >
              <I />
              {s}
            </button>
          ))}
        </div>
        {tool === "Select"
          ? "Tap a room to resize · Drag to move"
          : tool === "Erase"
            ? "Select a room or drawing to remove"
            : start
              ? "Pick end point · Select tool again to cancel"
              : "Pick two points · 0.25 m snap · North up"}
      </div>
    </>
  );
}
