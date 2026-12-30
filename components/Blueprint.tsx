import { doors, edge, type Space } from "@/lib/spaces";
const ink = "#181e25";
export function Fixture({ r }: { r: Space }) {
  const { w, d, x, z } = r;
  const type = {
    "Living room": 3,
    Majlis: 3,
    "Media lounge": 3,
    Bedroom: 0,
    "Dining room": 4,
    Office: 5,
    Kitchen: 2,
    Bathroom: 1,
    Laundry: 7,
    Empty: -1,
  }[r.decor.furniture];
  if (type < 0) return null;
  const scale = Math.min(1, w * 0.24, d * 0.32);
  return (
    <g
      transform={`translate(${x + (r.row ? w - 0.15 : 0.15)} ${z + 0.15}) scale(${r.row ? -scale : scale} ${scale})`}
      stroke="#89939c"
      fill="none"
      strokeWidth=".035"
      pointerEvents="none"
    >
      {r.decor.furniture === "Media lounge" ? (
        <>
          <rect width="2.4" height=".42" />
          <rect y="1" width=".6" height=".65" rx=".1" />
          <rect x="1.8" y="1" width=".6" height=".65" rx=".1" />
          <rect x=".8" y="1" width=".8" height=".58" />
        </>
      ) : r.decor.furniture === "Majlis" ? (
        <>
          <path d="M0 0H2.5V.65H.65V2.4H0Z" />
          <circle cx="1.2" cy="1.38" r=".3" />
          <circle cx="1.88" cy="1.38" r=".3" />
        </>
      ) : type === 0 || type === 6 ? (
        <>
          <rect width="1.55" height="2.05" rx=".05" />
          <rect x=".1" y=".1" width=".61" height=".37" rx=".08" />
          <rect x=".84" y=".1" width=".61" height=".37" rx=".08" />
          <path d="M0 .6H1.55M0 .73H1.55M0 1.81H1.55" />
        </>
      ) : type === 3 ? (
        <>
          <rect width=".88" height="2.55" rx=".14" />
          <path d="M.22 .05V2.5M.22 .84H.88M.22 1.68H.88" />
          <rect x="1.25" y=".65" width=".56" height="1.2" rx=".1" />
        </>
      ) : type === 1 ? (
        <>
          <rect width=".94" height=".94" />
          <path d="M0 0L.94 .94M.94 0L0 .94" />
          <ellipse cx=".34" cy="1.55" rx=".31" ry=".22" />
          <rect x="0" y="1.3" width=".2" height=".5" />
        </>
      ) : type === 4 ? (
        <>
          <rect x=".25" y=".3" width="1" height="1.6" rx=".1" />
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={i % 2 ? 1.45 : 0.05}
              cy={i < 2 ? 0.65 : 1.5}
              r=".19"
            />
          ))}
        </>
      ) : (
        <>
          <rect width=".7" height="2.15" />
          <rect x=".1" y=".16" width=".5" height=".58" rx=".06" />
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={i % 2 ? 0.51 : 0.19}
              cy={i < 2 ? 1.4 : 1.74}
              r=".12"
            />
          ))}
        </>
      )}
    </g>
  );
}
export function PassageAreas({ spaces }: { spaces: Space[] }) {
  return (
    <g pointerEvents="none">
      {spaces
        .filter((r) => r.kind)
        .map(({ x, z, w, d, kind, name, key, unit }) => {
          const stairs = kind === "stairs",
            lift = kind === "lift",
            vertical = d > w && !lift;
          const text =
            kind === "hall" &&
            spaces.filter((s) => s.kind === "hall").length > 1
              ? String.fromCharCode(65 + unit) + " · " + name
              : name;
          const size = Math.min(
            0.44,
            (vertical ? w : d) * 0.29,
            (vertical ? d : w) / (text.length * 0.67 + 1),
          );
          return (
            <g key={key} data-space={kind}>
              <rect
                x={x}
                y={z}
                width={w}
                height={d}
                fill={lift ? "#e8eef4" : "#fafaf8"}
                stroke={ink}
                strokeWidth=".12"
              />
              {stairs &&
                Array.from({ length: 11 }, (_, i) => (
                  <path
                    key={i}
                    d={`M${x + 0.08} ${z + (d * (i + 1)) / 12}h${w - 0.16}`}
                    stroke={ink}
                    strokeWidth=".025"
                  />
                ))}
              {lift && (
                <path
                  d={`M${x} ${z}l${w} ${d}m0 ${-d}l${-w} ${d}`}
                  stroke="#6f7d90"
                  strokeWidth=".04"
                />
              )}
              <text
                transform={`translate(${x + w / 2} ${z + d / 2}) rotate(${vertical ? -90 : 0})`}
                dy=".35em"
                fontWeight="600"
                fontSize={size}
                fill={ink}
                stroke="white"
                strokeWidth=".12"
                paintOrder="stroke"
              >
                {text}
              </text>
            </g>
          );
        })}
    </g>
  );
}
export function Openings({
  spaces,
  mini = false,
}: {
  spaces: Space[];
  mini?: boolean;
}) {
  return (
    <g pointerEvents="none" fill="none" stroke={ink} strokeWidth=".034">
      {!mini &&
        spaces
          .filter((r) => r.type >= 0)
          .map((r) =>
            [0, 1].map((axis) =>
              [-1, 1].map((side) => {
                const { start, end, fixed, exterior } = edge(
                  r,
                  spaces,
                  axis,
                  side,
                );
                if (!exterior || end - start <= 1.25) return null;
                const len = Math.min(2.6, (end - start) * 0.65),
                  t = (start + end) / 2;
                return (
                  <g
                    key={r.key + axis + ":" + side}
                    transform={`translate(${axis ? fixed : t} ${axis ? t : fixed}) rotate(${axis ? 90 : 0})`}
                  >
                    <rect
                      x={-len / 2}
                      y="-.085"
                      width={len}
                      height=".17"
                      fill="white"
                    />
                    <path d={`M${-len / 2} 0h${len} M0 -.085v.17`} />
                  </g>
                );
              }),
            ),
          )}
      {doors(spaces).map(({ room, other, axis, fixed, a, b }) => {
        const len = b - a,
          dir = room.kind ? 1 : -1;
        return (
          <g
            key={room.key + ":" + other.key}
            transform={`translate(${axis ? fixed : a} ${axis ? a : fixed}) ${axis ? "matrix(0 1 1 0 0 0)" : ""} scale(1 ${dir})`}
          >
            <path
              d={`M0 0h${len}`}
              stroke="white"
              strokeWidth={mini ? ".26" : ".2"}
            />
            {!mini && !(room.unit === -2 && other.unit === -2) && (
              <>
                <path d={`M0 0v${len}`} strokeWidth=".05" />
                <path
                  d={`M0 ${len}A${len} ${len} 0 0 0 ${len} 0`}
                  strokeWidth=".023"
                />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}
