import { Rooms, Level } from "./Planner";
import { useState } from "react";
import { calc, fmt } from "@/lib/calc";
import { sides } from "@/types/land";
import type { Drawing, Land, Point } from "@/types/land";
import { BrickWall, SquareDashed, Ruler, Eraser } from "lucide-react";
export default function Plan({
  p,
  plat,
  so,
  edit,
}: {
  p: Land;
  plat: boolean;
  so: boolean;
  edit: (patch: Partial<Land>) => void;
}) {
  const [tool, choose] = useState<Drawing["kind"] | "Erase">("Wall"),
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
  const [floor, setFloor] = useState(0),
    level = Math.min(floor, p.floors - 1);
  const dims = !p.hidden.includes("Dimensions");
  const lot = (
    <rect
      width={L}
      height={W}
      fill={plat ? "#d4e5ff" : "#f0f6e8"}
      stroke="#2466e0"
      strokeWidth={0.1 * k}
    />
  );
  return (
    <>
      {!plat && !p.hidden.includes("Rooms") && p.floors > 1 && (
        <div className="float floor">
          <Level p={p} level={level} set={setFloor} />
        </div>
      )}
      <svg
        letterSpacing="0"
        textRendering="geometricPrecision"
        className="plan"
        style={{ cursor: plat ? "default" : "crosshair" }}
        viewBox={
          plat
            ? `${-L * 0.77} ${-W * 0.77} ${L * 2.54} ${W * 2.54}`
            : `${-4 * k} ${-4 * k} ${L + 8 * k} ${W + 8 * k}`
        }
        fontSize={0.69 * k}
        textAnchor="middle"
        fill="#233a53"
        onPointerMove={(e) => move(point(e))}
        onPointerDown={(e) => {
          if (plat || tool === "Erase") return;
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
        {plat &&
          [-1, 0, 1].flatMap((i) =>
            [-1, 0, 1].map((j) => (
              <g
                key={i + "," + j}
                transform={`translate(${i * L * 0.69 + (i > 0 ? L * 0.31 : 0)} ${j * W * 0.69 + (j > 0 ? W * 0.31 : 0)})`}
              >
                <rect
                  width={i ? L * 0.69 : L}
                  height={j ? W * 0.69 : W}
                  fill="white"
                  stroke="#96a9bb"
                  strokeWidth=".08"
                />
                <text x={i ? L * 0.345 : L / 2} y={j ? W * 0.345 : W / 2}>
                  Neighbor
                </text>
              </g>
            )),
          )}
        {!p.hidden.includes("Roads") &&
          p.roads.map((s) => {
            const hz = s === "North" || s === "South",
              r = k * (plat ? 2.5 : 1.6);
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
        {plat ? (
          <text x={L / 2} y={W / 2} fontWeight="700" fontSize={k}>
            {p.lot} · {fmt(c.area)} m²
          </text>
        ) : (
          <>
            <defs>
              <pattern
                id="grid"
                width="1"
                height="1"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 1V0H1"
                  stroke="#92a69a"
                  strokeWidth=".04"
                  fill="none"
                />
              </pattern>
            </defs>
            <rect width={L} height={W} fill="url(#grid)" />
            {!p.hidden.includes("Boundary") && (
              <rect
                width={L}
                height={W}
                stroke="#304760"
                fill="none"
                strokeWidth=".2"
              />
            )}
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
                    transform={
                      c.gate === "South" ? "rotate(180 0 2.5)" : undefined
                    }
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
                {!p.hidden.includes("Rooms") ? (
                  <Rooms p={p} level={level} so={so} />
                ) : (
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
            )}
            {!p.hidden.includes("Drawings") &&
              [
                ...p.drawings,
                ...(start && end && tool !== "Erase"
                  ? [{ a: start, b: end, kind: tool }]
                  : []),
              ].map(({ a: [x, y], b: [u, v], kind }, i) => (
                <g
                  key={i}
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
                    <line x1={x} y1={y} x2={u} y2={v} />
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
              ))}
          </>
        )}
      </svg>
      {plat ? (
        <span className="hint">
          Schematic neighborhood · North up · Not a survey
        </span>
      ) : (
        <div className="builder">
          <div className="float">
            {(
              [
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
          {tool === "Erase"
            ? "Select a drawing to remove"
            : start
              ? "Pick end point · Select tool again to cancel"
              : "Pick two points · 0.25 m snap · North up"}
        </div>
      )}
    </>
  );
}
