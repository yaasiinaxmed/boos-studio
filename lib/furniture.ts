import * as T from "three";
import type { Space } from "./spaces";
type Box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  round?: boolean,
) => void;

// Place furniture against the wall opposite the entry view, keeping the hall side clear.
export function furnish(
  r: Space,
  box: Box,
  parts: T.BufferGeometry[],
  solidBack: boolean,
) {
  const { look, wood, fabric, metal, furniture: f } = r.decor;
  if (f === "Empty" || r.kind || Math.min(r.w, r.d) < 1.1) return;
  const start = parts.length,
    X = r.x + r.w / 2;
  const linen = "#f8efe0",
    ink = "#192735",
    blue = "#33516a",
    glass = "#b9d8dc";
  const tone = (c: string, k: number) =>
    "#" + new T.Color(c).multiplyScalar(k).getHexString();
  const scale = Math.min(1.22, (r.w - 0.34) / 4.4, (r.d - 0.32) / 3.75);
  function b(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    turn = 0,
    tilt = 0,
  ) {
    box(0, 0, 0, w * scale, h, d * scale, c);
    parts
      .at(-1)!
      .rotateZ(tilt)
      .rotateY(turn)
      .translate(X + x * scale, y, r.z + 0.18 + z * scale);
  }
  function lamp(x: number, z: number) {
    b(x, 1.06, z, 0.05, 2.1, 0.05, metal);
    b(x, 0.05, z, 0.39, 0.08, 0.39, wood);
    b(x, 1.79, z, 0.44, 0.42, 0.44, "#fffde7");
    b(x, 1.57, z, 0.46, 0.035, 0.46, metal);
  }
  function rug() {
    const royal = f === "Majlis";
    for (const [i, c] of (royal
      ? [wood, metal, fabric, linen, fabric]
      : [wood, linen, "#baa994"]
    ).entries())
      b(0, 0.008 + i * 0.006, 1.85, 3.55 - i * 0.15, 0.008, 2.62 - i * 0.15, c);
    if (royal)
      for (const s of [-1, 1])
        for (let i = -5; i <= 5; i++)
          b(
            i * 0.26,
            0.043,
            1.85 + s * 0.85,
            0.115,
            0.008,
            0.115,
            metal,
            Math.PI / 4,
          );
  }
  function couch(n: number, side: boolean, c: string) {
    const len = n * 0.81;
    function seat(
      u: number,
      y: number,
      v: number,
      w: number,
      h: number,
      d: number,
      color: string,
    ) {
      if (side) b(-1.72 + v, y, 2.05 + u, d, h, w, color);
      else b(u, y, 0.52 + v, w, h, d, color);
    }
    seat(0, 0.13, 0, len + 0.23, 0.15, 0.76, wood);
    seat(0, 0.24, 0, len + 0.23, 0.14, 0.84, c);
    seat(0, 0.63, -0.36, len + 0.24, 0.78, 0.16, tone(c, 0.67));
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 0.81;
      seat(a, 0.38, 0.06, 0.796, 0.18, 0.74, tone(c, 1.14));
      seat(a, 0.71, -0.22, 0.792, 0.49, 0.16, c);
      seat(a, 0.49, 0.06, 0.78, 0.025, 0.71, tone(c, 0.87));
    }
    for (const s of [-1, 1]) {
      seat(s * (len / 2 + 0.066), 0.5, 0, 0.14, 0.46, 0.82, c);
      seat(
        s * (len / 2 - 0.29),
        0.69,
        0.01,
        0.375,
        0.39,
        0.16,
        s === 1 ? metal : linen,
      );
    }
  }
  function table(w: number, d: number, h: number, z: number) {
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        b(s * w * 0.41, h / 2, z + j * d * 0.39, 0.055, h, 0.055, metal);
    b(0, h - 0.05, z, w, 0.08, d, wood);
    b(0, h, z, w + 0.04, 0.033, d + 0.04, look === "sky" ? glass : linen);
    b(0.15, h + 0.05, z, 0.34, 0.055, 0.22, fabric);
    b(0.12, h + 0.096, z, 0.31, 0.035, 0.21, wood);
  }
  function disc(
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    color: string,
  ) {
    box(
      X + x * scale,
      y,
      r.z + 0.18 + z * scale,
      width * scale,
      h,
      width * scale,
      color,
      true,
    );
  }
  if (solidBack && f !== "Media lounge") {
    if (look === "majlis" || f === "Majlis") {
      for (const s of [-1, 1]) {
        b(s * 1.63, 1.5, 0.02, 1, 2.95, 0.11, wood);
        for (let i = 0; i < 7; i++)
          b(
            s * (1.26 + i * 0.125),
            1.5,
            0.1,
            0.044,
            2.9,
            0.06,
            i % 3 ? metal : "#93613a",
          );
      }
      b(0, 1.91, 0.04, 2.18, 1.19, 0.09, wood);
      b(0, 1.91, 0.097, 2.09, 1.11, 0.04, metal);
      b(0, 1.91, 0.13, 2, 1.02, 0.035, fabric);
      for (const x of [-0.61, 0, 0.61])
        for (let j = 0; j < 2; j++)
          b(
            x,
            1.9,
            0.17 + j * 0.024,
            0.4,
            0.4,
            0.024,
            j ? linen : metal,
            0,
            (j * Math.PI) / 4,
          );
    } else if (look === "sky" || look === "loft") {
      b(-0.85, 1.49, 0.01, 2.5, 2.97, 0.08, wood);
      for (let i = 0; i < 11; i++)
        b(-2 + i * 0.077, 1.5, 0.08, 0.037, 2.98, 0.08, i % 3 ? wood : metal);
      for (const i of [0, 1, 2]) {
        const x = -0.57 + i * 0.62;
        b(x, 1.86, 0.105, 0.565, 1.2, 0.064, metal);
        b(x, 1.86, 0.15, 0.515, 1.15, 0.04, i === 1 ? fabric : linen);
        b(
          x,
          1.66 + i * 0.15,
          0.18,
          0.4,
          0.32,
          0.018,
          i === 1 ? linen : blue,
          0,
          0.23,
        );
      }
      b(-1.1, 2.79, 0.1, 1.93, 0.025, 0.05, "#fffde7");
    } else {
      b(0, 1.89, 0.03, 1.7, 0.91, 0.09, wood);
      b(0, 1.89, 0.09, 1.58, 0.8, 0.04, glass);
      b(0, 1.69, 0.13, 1.57, 0.38, 0.04, fabric);
    }
  }
  if (f === "Media lounge") {
    if (solidBack) {
      b(0, 1.5, 0.02, 3.98, 2.94, 0.1, wood);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++)
          b(
            side * (1.38 + i * 0.075),
            1.49,
            0.115,
            0.035,
            2.92,
            0.085,
            i % 2 ? metal : wood,
          );
        b(side * 1.32, 1.5, 0.12, 0.032, 2.82, 0.04, "#fffde7");
      }
    }
    b(0, 1.49, 0.25, 2.34, 1.33, 0.1, "#111b29");
    b(0, 1.49, 0.31, 2.25, 1.24, 0.03, "#253951");
    for (let j = 0; j < 17; j++) {
      const height =
        0.15 + 0.23 * (1 + Math.sin(j * 0.92)) + 0.15 * Math.cos(j * 1.3);
      b(
        (j - 8) * 0.13,
        0.91 + height / 2,
        0.33,
        0.131,
        height,
        0.015,
        j % 3 ? blue : "#496881",
      );
    }
    b(0.55, 1.76, 0.355, 0.26, 0.26, 0.025, metal, 0, 0.78);
    b(0, 0.46, 0.34, 3.67, 0.4, 0.54, wood);
    for (let i = -2; i <= 2; i++)
      b(i * 0.72, 0.46, 0.63, 0.707, 0.35, 0.052, linen);
    b(0, 0.68, 0.34, 3.71, 0.055, 0.61, metal);
    b(0, 0.75, 0.52, 1.27, 0.095, 0.12, ink);
    b(0, 0.018, 2.02, 3.45, 0.02, 2.23, fabric);
    for (let i = -5; i <= 5; i++)
      b(i * 0.3, 0.033, 2.02, 0.017, 0.006, 2.18, glass);
    for (const side of [-1, 1]) {
      const cx = side * 1.42;
      disc(cx, 0.155, 1.99, 0.51, 0.3, metal);
      b(cx, 0.43, 1.99, 0.96, 0.27, 0.89, side < 0 ? fabric : linen);
      b(
        cx + side * 0.38,
        0.75,
        1.99,
        0.22,
        0.84,
        0.9,
        side < 0 ? fabric : linen,
      );
      for (const j of [-1, 1])
        b(cx, 0.62, 1.99 + j * 0.44, 0.89, 0.28, 0.12, wood);
      b(cx + side * 0.21, 0.77, 1.99, 0.15, 0.39, 0.39, metal);
    }
    table(1.05, 0.75, 0.43, 2);
    for (const i of [-1, 0, 1]) {
      const y = 2.25 + Math.abs(i) * 0.22;
      disc(i * 0.48, (3 + y) / 2, 1.58, 0.022, 3 - y, ink);
      disc(i * 0.48, y, 1.58, 0.24, 0.19, metal);
      disc(i * 0.48, y - 0.11, 1.58, 0.21, 0.045, "#fffde7");
    }
  } else if (f === "Living room" || f === "Majlis") {
    rug();
    couch(f === "Majlis" ? 4 : 3, false, fabric);
    if (f === "Majlis" || look === "sky" || look === "loft")
      couch(2, true, f === "Majlis" ? fabric : linen);
    if (f !== "Majlis") table(1.4, 0.76, 0.46, 1.94);
    if (f === "Majlis") {
      for (const side of [-1, 1]) {
        const y = side < 0 ? 0.4 : 0.51;
        disc(0.48 * side, y / 2, 1.84, 0.45, y, wood);
        disc(0.48 * side, y, 1.84, 0.87, 0.08, metal);
        disc(0.48 * side, y + 0.048, 1.84, 0.78, 0.025, wood);
        disc(0.48 * side, y + 0.08, 1.84, 0.48, 0.03, metal);
        for (const j of [-1, 1])
          disc(0.48 * side + j * 0.096, y + 0.155, 1.84, 0.12, 0.13, linen);
      }
      b(0, 2.69, 1.84, 0.045, 0.61, 0.045, metal);
      for (let i = 0; i < 8; i++) {
        const t = (i * Math.PI) / 4,
          x = Math.sin(t) * 0.46,
          z = 1.84 + Math.cos(t) * 0.46;
        b(x * 0.5, 2.38, (z + 1.84) / 2, 0.035, 0.04, 0.51, metal, t);
        b(x, 2.45, z, 0.12, 0.16, 0.12, "#fffde7");
      }
    } else lamp(1.65, 0.62);
  } else if (f === "Bedroom") {
    rug();
    b(0, 0.73, 0.21, 2.1, 1.38, 0.16, wood);
    b(0, 0.28, 1.35, 1.94, 0.44, 2.11, wood);
    b(0, 0.57, 1.35, 1.88, 0.22, 2.08, linen);
    b(0, 0.705, 1.67, 1.91, 0.1, 1.51, fabric);
    b(0, 0.78, 2.03, 1.94, 0.06, 0.51, metal);
    for (const s of [-1, 1]) {
      b(s * 0.46, 0.775, 0.63, 0.83, 0.18, 0.44, linen);
      b(s * 1.36, 0.34, 0.57, 0.57, 0.64, 0.56, wood);
      b(s * 1.36, 0.88, 0.57, 0.06, 0.46, 0.06, metal);
      b(s * 1.36, 1.12, 0.57, 0.35, 0.33, 0.35, "#fffde7");
    }
  } else if (f === "Dining room" || f === "Office") {
    rug();
    table(2.35, 1, 0.79, 1.74);
    for (const s of f === "Office" ? [-1] : [-1, 1])
      for (const i of f === "Office" ? [0] : [-1, 0, 1]) {
        b(i * 0.77, 0.24, 1.74 + s * 0.72, 0.4, 0.45, 0.41, wood);
        b(i * 0.77, 0.49, 1.74 + s * 0.72, 0.54, 0.12, 0.52, fabric);
        b(i * 0.77, 0.76, 1.74 + s * 0.97, 0.54, 0.61, 0.075, fabric);
      }
    if (f === "Office") {
      b(0, 1, 1.69, 0.09, 0.42, 0.08, metal);
      b(0, 1.36, 1.69, 1.09, 0.64, 0.06, ink);
      b(0, 1.36, 1.73, 1, 0.55, 0.02, blue);
    }
  } else {
    for (const i of [-1, 0, 1]) {
      b(i, 0.42, 0.57, 0.98, 0.84, 0.75, wood);
      b(i, 0.69, 0.96, 0.33, 0.045, 0.04, metal);
      if (f === "Kitchen" && solidBack) b(i, 2, 0.39, 0.98, 0.82, 0.48, fabric);
    }
    b(0, 0.9, 0.57, 3.1, 0.11, 0.85, linen);
    b(0, 0.96, 0.56, 0.78, 0.02, 0.49, ink);
    b(0, 1.12, 0.29, 0.05, 0.33, 0.05, metal);
    b(0, 1.28, 0.46, 0.05, 0.05, 0.36, metal);
    if (f === "Bathroom") {
      b(-1.58, 0.32, 2, 0.77, 0.59, 1.6, linen);
      b(-1.58, 0.62, 2, 0.62, 0.04, 1.39, glass);
      b(1.27, 0.25, 2, 0.57, 0.47, 0.85, linen);
      b(1.27, 0.7, 1.7, 0.6, 0.65, 0.2, linen);
    } else if (f === "Laundry") {
      b(-1, 0.45, 0.96, 0.58, 0.58, 0.07, ink);
    } else table(2.15, 0.78, 0.86, 2.22);
  }
  if (r.row === 1)
    for (const part of parts.slice(start))
      part.rotateY(Math.PI).translate(2 * X, 0, 2 * r.z + r.d);
}
