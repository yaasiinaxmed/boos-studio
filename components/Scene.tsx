import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { model } from "@/lib/model";
import type { Land } from "@/types/land";
import { Minus, Plus, Scan, Sun, Moon, Compass } from "lucide-react";
import { angles } from "@/types/land";
type Props = {
  p: Land;
  sun: boolean;
  angle: string;
  setAngle: (v: string) => void;
  toggle: () => void;
  report: (v: string) => void;
};
export default function Scene({
  p,
  sun,
  angle,
  setAngle,
  toggle,
  report,
}: Props) {
  const engine = useRef<T.WebGLRenderer | null>(null);
  const pose = useRef<{
    key: string;
    position: T.Vector3;
    target: T.Vector3;
    zoom: number;
  } | null>(null);
  const host = useRef<HTMLDivElement>(null),
    zoom = useRef((n: number) => {}),
    [reset, set] = useState(0),
    [failed, fail] = useState(false);
  useEffect(() => {
    const el = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      fail(true);
      return;
    }
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    el.prepend(renderer.domElement);
    engine.current = renderer;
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
    const scene = new T.Scene(),
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
    const orbit = new OrbitControls(cam, renderer.domElement);
    orbit.maxPolarAngle = Math.PI * 0.49;
    orbit.minZoom = 0.3;
    orbit.maxZoom = 10;
    orbit.zoomToCursor = true;
    const L = p.length,
      W = p.width,
      m = Math.max(L, W, p.floors * 3.5),
      villa = model(p, sun);
    const light = new T.DirectionalLight(
      sun ? 0xffeed6 : 0xabcaff,
      sun ? 2.15 : 1.05,
    );
    light.position.set(-m * 0.65, m, m * 0.45);
    light.castShadow = true;
    Object.assign(light.shadow.camera, {
      left: -m,
      right: m,
      top: m,
      bottom: -m,
      far: m * 4,
    });
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.normalBias = 0.025;
    light.shadow.bias = -0.00015;
    const plane = new T.Mesh(
      new T.PlaneGeometry(m * 6, m * 6),
      new T.ShadowMaterial({ opacity: 0.13 }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.69;
    plane.receiveShadow = true;
    scene.add(
      villa,
      new T.HemisphereLight(
        sun ? 0xf3f8ff : 0x809fea,
        0xffe8d6,
        sun ? 1.64 : 0.65,
      ),
      light,
      plane,
    );
    const dirs = [
      [-0.77, 0.84, 1],
      [0, 0.14, 1],
      [-1, 0.14, 0],
      [1, 0.14, 0],
      [0, 0.14, -1],
      [0, 1, 0.0001],
    ];
    orbit.target.set(-0.5, p.floors * 1.52, 0.5);
    cam.position
      .set(...(dirs[angles.indexOf(angle)] as [number, number, number]))
      .normalize()
      .multiplyScalar(m * 3)
      .add(orbit.target);
    const key = [angle, reset, L, W, p.floors].join("/");
    if (pose.current?.key === key) {
      cam.position.copy(pose.current.position);
      cam.zoom = pose.current.zoom;
      orbit.target.copy(pose.current.target);
    }
    orbit.update();
    const svg = el.querySelector("svg")!,
      needle = el.querySelector("i")!;
    function render() {
      renderer.render(scene, cam);
      const a = orbit.getAzimuthalAngle();
      needle.style.transform = "rotate(" + a + "rad)";
      report(
        angle +
          " preset, current azimuth " +
          Math.round((a * 180) / Math.PI) +
          "° from south toward east, elevation " +
          Math.round(90 - (orbit.getPolarAngle() * 180) / Math.PI) +
          "°",
      );
      const w = el.clientWidth,
        h = el.clientHeight;
      function pt(x: number, z: number) {
        const v = new T.Vector3(x - L / 2, 0.16, z - W / 2).project(cam);
        return [((v.x + 1) * w) / 2, ((1 - v.y) * h) / 2];
      }
      function dim([x, y]: number[], [u, v]: number[], n: number) {
        const len = Math.hypot(u - x, v - y);
        if (len < 86) return "";
        return `<g transform="translate(${(x + u) / 2} ${(y + v) / 2}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI + (u < x ? 180 : 0)})"><path d="M${-len / 2} 0h${len}m0 -6v12M${-len / 2} -6v12" stroke="#2360cd" stroke-width="1.6"/><rect x="-33" y="-12" width="66" height="24" rx="5" fill="#fff"/><text y="5" text-anchor="middle" fill="#1859c8" font-weight="650" font-size="13">${n} m</text></g>`;
      }
      svg.innerHTML =
        p.hidden.includes("Dimensions") || orbit.getPolarAngle() > 1.38
          ? ""
          : dim(pt(0, W + 1.3), pt(L, W + 1.3), L) +
            dim(pt(-1.3, 0), pt(-1.3, W), W);
    }
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const height = Math.max(
        (L + W) * 0.74 + 5,
        (((L + W) * 0.79 + 9) * h) / w,
        p.floors * 4.5 + 18,
      );
      cam.left = (-height * w) / h / 2;
      cam.right = -cam.left;
      cam.top = height / 2;
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      renderer.setSize(w, h);
      render();
    }
    zoom.current = (n) => {
      cam.zoom = T.MathUtils.clamp(cam.zoom * n, 0.3, 10);
      cam.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    orbit.addEventListener("change", render);
    return () => {
      ro.disconnect();
      orbit.dispose();
      for (const item of [villa, plane]) {
        item.geometry.dispose();
        item.material.dispose();
      }
      light.dispose();
      pose.current = {
        key,
        position: cam.position.clone(),
        target: orbit.target.clone(),
        zoom: cam.zoom,
      };
    };
  }, [p, sun, angle, reset, report]);
  return (
    <>
      <div className="absolute inset-0" ref={host}>
        <svg className="absolute inset-0 pointer-events-none size-full" />
        <i className="compass">
          N<div />
        </i>
      </div>
      {failed && (
        <div className="float center">
          WebGL unavailable. Open 2D Plan or enable hardware acceleration.
        </div>
      )}
      <div className="float tools">
        {(
          [
            [Plus, "Zoom in", () => zoom.current(1.2)],
            [Minus, "Zoom out", () => zoom.current(1 / 1.2)],
            [Scan, "Fit view", () => set(reset + 1)],
            [sun ? Sun : Moon, "Toggle lighting", toggle],
          ] as const
        ).map(([Icon, title, fn]) => (
          <button key={title} title={title} onClick={fn}>
            <Icon />
          </button>
        ))}
      </div>
      <label className="float camera">
        <Compass />
        <select
          aria-label="Camera"
          value={angle}
          onChange={(e) => setAngle(e.target.value)}
        >
          {angles.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      <span className="hint">
        Drag to orbit　·　Right-drag to pan　·　Scroll to zoom
      </span>
    </>
  );
}
