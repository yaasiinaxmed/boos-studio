import { useEffect, useMemo, useRef, useState } from "react";
import * as T from "three";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  LocateFixed,
} from "lucide-react";
import { floorRooms, interior } from "@/lib/interior";
import { fmt } from "@/lib/calc";
import type { Land } from "@/types/land";
import { Level } from "./Planner";
import Choice from "./Choice";

export default function Walk({
  p,
  so,
  report,
}: {
  p: Land;
  so: boolean;
  report: (a: string) => void;
}) {
  const [floor, setFloor] = useState(0),
    level = Math.min(floor, p.floors - 1);
  const rooms = useMemo(() => floorRooms(p, level, so), [p, level, so]);
  const [current, setCurrent] = useState(0),
    index = Math.min(current, rooms.length - 1),
    room = rooms[index];
  const host = useRef<HTMLDivElement>(null),
    marker = useRef<SVGGElement>(null);
  const jump = useRef((i: number) => {}),
    keys = useRef(new Set<string>());
  const labels = rooms.map((r, i) => {
    const n = rooms
      .slice(0, i + 1)
      .filter((q) => r.unit === q.unit && r.name === q.name).length;
    return (
      (p.units > 1 && r.unit >= 0
        ? String.fromCharCode(65 + r.unit) + " · "
        : "") +
      r.name +
      (n > 1 ? " " + n : "")
    );
  });
  const engine = useRef<T.WebGLRenderer | null>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const el = host.current!;
    try {
      engine.current = new T.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      fail(true);
      return;
    }
    const renderer = engine.current;
    el.appendChild(renderer.domElement);
    return () => {
      renderer.dispose();
      renderer.domElement.remove();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    const el = host.current!;
    const renderer = engine.current!;
    if (!renderer) return;
    renderer.domElement.hidden = !rooms.length;
    if (!rooms.length) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(78, 1, 0.018, 220);
    const { mesh, canWalk } = interior(rooms, level);
    const lamp = new T.PointLight(0xffedcf, 7, 9, 1.6);
    const sun = new T.DirectionalLight(0xfff8e7, 0.83);
    sun.position.set(-4, 7, 2);
    scene.add(mesh, new T.HemisphereLight(0xfffaf1, 0xe7d6c8, 1.53), lamp, sun);
    scene.background = new T.Color("#c2deef");
    let yaw = 0,
      pitch = -0.08,
      active = 0,
      frame = 0,
      last = 0,
      pointer: number | undefined;
    function draw() {
      cam.rotation.set(pitch, yaw, 0, "YXZ");
      const a = rooms[active];
      lamp.position.set(a.x + a.w / 2, 2.68, a.z + a.d / 2);
      renderer.render(scene, cam);
      marker.current?.setAttribute(
        "transform",
        `translate(${cam.position.x} ${cam.position.z}) rotate(${(-yaw * 180) / Math.PI})`,
      );
      report(
        "Interior floor " +
          (level + 1) +
          ", " +
          rooms[active].name +
          ", eye height 1.6m, yaw " +
          Math.round((yaw * 180) / Math.PI) +
          " degrees west of north",
      );
    }
    function resize() {
      if (!el.clientHeight) return;
      cam.aspect = el.clientWidth / el.clientHeight;
      cam.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      draw();
    }
    jump.current = (i) => {
      const r = rooms[i];
      if (!r) return;
      active = i;
      setCurrent(i);
      cam.position.set(r.x + r.w * 0.5, 1.6, r.z + r.d * 0.68);
      yaw = r.w > r.d * 1.5 ? 0.75 : -0.48;
      pitch = -0.1;
      draw();
    };
    jump.current(0);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const held = keys.current;
    const down = (e: KeyboardEvent) => {
      if (
        document.querySelector("[role=dialog],[role=listbox],dialog[open]") ||
        (e.target as Element)?.closest(
          "input,textarea,[role=combobox][data-state=open]",
        )
      )
        return;
      const k = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(k) &&
        !e.ctrlKey &&
        !e.metaKey
      ) {
        e.preventDefault();
        held.add(k);
      }
    };
    const up = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());
    const clear = () => held.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    const canvas = renderer.domElement;
    let px = 0,
      py = 0;
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      px = e.clientX;
      py = e.clientY;
    };
    canvas.onlostpointercapture = () => {
      pointer = undefined;
    };
    canvas.onpointermove = (e) => {
      if (pointer !== e.pointerId) return;
      yaw -= (e.clientX - px) * 0.005;
      pitch = T.MathUtils.clamp(pitch - (e.clientY - py) * 0.005, -1.32, 1.32);
      px = e.clientX;
      py = e.clientY;
      draw();
    };
    function tick(t: number) {
      frame = requestAnimationFrame(tick);
      const speed = Math.min(0.045, (t - last) / 1000) * 2.35;
      last = t;
      if (!held.size) return;
      const f =
        Number(held.has("w") || held.has("arrowup")) -
        Number(held.has("s") || held.has("arrowdown"));
      const s = Number(held.has("d")) - Number(held.has("a"));
      yaw +=
        (Number(held.has("arrowleft")) - Number(held.has("arrowright"))) *
        speed *
        0.76;
      const x =
          cam.position.x + speed * (s * Math.cos(yaw) - f * Math.sin(yaw)),
        z = cam.position.z - speed * (f * Math.cos(yaw) + s * Math.sin(yaw));
      if (canWalk(x, cam.position.z)) cam.position.x = x;
      if (canWalk(cam.position.x, z)) cam.position.z = z;
      const next = rooms.findIndex(
        (r) =>
          cam.position.x >= r.x &&
          cam.position.x <= r.x + r.w &&
          cam.position.z >= r.z &&
          cam.position.z <= r.z + r.d,
      );
      if (next >= 0 && active !== next) {
        active = next;
        setCurrent(next);
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clear();
      ro.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      mesh.geometry.dispose();
      mesh.material.dispose();
      canvas.onpointermove =
        canvas.onpointerdown =
        canvas.onlostpointercapture =
          null;
    };
  }, [rooms, level, report]);
  return (
    <>
      <div ref={host} className="walk" />
      {failed && (
        <div className="float center">Enable WebGL to walk inside.</div>
      )}
      <div className="float destination">
        <Level p={p} level={level} set={setFloor} />
        {room && (
          <>
            <Choice
              label="Enter room"
              options={labels}
              index={index}
              change={(i) => jump.current(i)}
            />
            <button title="Center in room" onClick={() => jump.current(index)}>
              <LocateFixed />
            </button>
          </>
        )}
      </div>
      {room ? (
        <>
          <div className="walkmap float">
            <svg viewBox={`-1 -1 ${p.length + 2} ${p.width + 2}`}>
              {rooms.map((r, i) => (
                <rect
                  key={r.key}
                  x={r.x}
                  y={r.z}
                  width={r.w}
                  height={r.d}
                  stroke={i === index ? "#2363eb" : "#64748b"}
                  strokeWidth=".13"
                  fill={i === index ? "#9ec8ff" : r.color}
                  onClick={() => jump.current(i)}
                >
                  <title>{labels[i]}</title>
                </rect>
              ))}
              <g ref={marker} pointerEvents="none">
                <path
                  d="M0 -1.15L.7 .7 0 .45 -.7 .7Z"
                  fill="#1547c9"
                  stroke="white"
                  strokeWidth=".16"
                />
              </g>
            </svg>
            {fmt(room.w * room.d)} m²
          </div>
          <div className="float steps">
            {(
              [
                ["w", "Forward", ArrowUp],
                ["a", "Step left", ArrowLeft],
                ["s", "Back", ArrowDown],
                ["d", "Step right", ArrowRight],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                aria-label={label}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  keys.current.add(key);
                }}
                onLostPointerCapture={() => keys.current.delete(key)}
              >
                <Icon />
              </button>
            ))}
          </div>
          <div className="walkhelp">
            Drag to look · WASD to walk · Tap map to enter
          </div>
        </>
      ) : (
        <div className="float center">
          No rooms on this floor. Choose another floor or plan rooms.
        </div>
      )}
    </>
  );
}
