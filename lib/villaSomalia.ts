import * as T from "three";

// Adapted from yaasiinaxmed/taalo, presidency.js (residenceExterior).
// Keep the facade in Taalo coordinates and map each storey to 3.2 m.
export function villaSomalia(
  add: (
    geometry: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) => void,
  X: number,
  Z: number,
  width: number,
  depth: number,
  floors: number,
) {
  const sx = width / 31,
    sy = 3.2 / 5.42,
    sz = depth / 15;
  const frame = "#211e20",
    rim = "#b6a795",
    bronze = "#503325",
    oak = "#794832",
    gold = "#e3b66c",
    stone = "@wall",
    panels = "@accent",
    glass = "@glass";
  function place(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    add(g.scale(sx, sy, sz), color, X + x * sx, y * sy, Z + z * sz);
  }
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    place(new T.BoxGeometry(w, h, d), color, x, y, z);
  }
  function roof(y: number, z: number, w: number, d: number, rise: number) {
    box(frame, 0, y - 0.14, z, w, 0.28, d);
    box("@roof", 0, y, z, w + 0.1, 0.19, d + 0.1);
    const slope = new T.BoxGeometry(w, rise, d),
      pos = slope.attributes.position,
      run = d * 0.44;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) < 0) continue;
      pos.setX(i, pos.getX(i) * (1 - (2 * run) / w));
      pos.setZ(i, pos.getZ(i) * (1 - (2 * run) / d));
    }
    place(slope, "@roof", 0, y + rise / 2, z);
    for (const s of [-1, 1])
      for (const flip of [false, true]) {
        const span = flip ? d : w,
          edge = (flip ? w : d) / 2;
        for (let x = 0.525 - span / 2; x < span / 2; x += 1.05) {
          const t = Math.min(span / 2 - Math.abs(x), run);
          const seam = new T.BoxGeometry(
            0.044,
            0.045,
            Math.hypot(t, (rise * t) / run),
          ).rotateX(s * Math.atan(rise / run));
          if (flip) seam.rotateY(Math.PI / 2);
          const mid = s * (edge - t / 2);
          place(
            seam,
            "@roof",
            flip ? mid : x,
            y + (rise * t) / run / 2,
            z + (flip ? x : mid),
          );
        }
      }
  }
  function bay(side: number, x: number, y: number, z: number, upper = false) {
    const w = upper ? 2.14 : 1.14,
      h = upper ? 4.44 : 2.69;
    function part(
      color: string,
      dx: number,
      dy: number,
      dz: number,
      l: number,
      b: number,
      d: number,
    ) {
      const u = x + dx,
        v = z + dz;
      if (side === 0) box(color, u, y + dy, v, l, b, d);
      else if (side === 2) box(color, -u, y + dy, -v, l, b, d);
      else box(color, side * v, y + dy, -side * u, d, b, l);
    }
    if (!upper) part(rim, 0, 0, 0.055, w + 0.38, h + 0.4, 0.24);
    part(frame, 0, 0, 0.151, w + 0.14, h + 0.16, 0.2);
    for (const s of [-1, 1]) {
      if (upper) part(frame, s * 1.21, 0, 0.24, 0.135, 5.32, 0.46);
      if (!upper && s < 0) continue;
      const cx = upper ? s * 0.54 : 0,
        l = upper ? 0.95 : 1.02;
      part(glass, cx, 0, 0.265, l, h, 0.06);
      for (const n of [-0.11, 0.41])
        part(frame, cx, h * n, 0.317, l + 0.02, 0.073, 0.06);
    }
  }
  const top = 5.42 * floors;
  box(stone, 0, 2.71, 0, 31, 5.42, 15);
  box(stone, 0, 2.86, 8.46, 12.44, 5.68, 2.06);
  for (let floor = 0; floor < floors; floor++) {
    const base = floor * 5.42,
      upper = floor > 0,
      y = base + (upper ? 2.73 : 2.4);
    if (upper) {
      box(panels, 0, y, 0, 34, 5.46, 16.8);
      box(frame, 0, base - 0.04, 0, 34.12, 0.17, 16.94);
      box(frame, 0, base + 2.91, 8.48, 12.4, 5.41, 0.23);
      for (let j = -4; j <= 4; j++)
        box(glass, j * 1.23, base + 3.15, 8.61, 1.14, 4.71, 0.07);
      box(stone, 0, base + 0.85, 9.23, 12.48, 1.62, 1.89);
      box(bronze, 0, base + 1.7, 9.32, 12.57, 0.09, 1.86);
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        bay(
          0,
          s * (upper ? 8.06 + 3.48 * i : 8.34 + 2.98 * i),
          y,
          upper ? 8.4 : 7.5,
          upper,
        );
      if (upper) {
        box(stone, s * 17, y, -5, 0.07, 5.45, 6.8);
        for (const z of [0.25, 3.61, 6.85]) bay(s, -z * s, y, 17, true);
        bay(s, 5.42 * s, y, 17);
      } else for (const z of [-5.7, -2, 1.7, 5.4]) bay(s, -z * s, y, 15.5);
    }
    for (let i = -4; i <= 4; i++)
      bay(2, i * (upper ? 3.67 : 3.44), y, upper ? 8.4 : 7.5, upper);
  }
  roof(top + 0.25, 0, 37.42, 19.54, 1.56);
  for (const s of [-1, 1]) {
    for (const x of [2.83, 6.05]) {
      box(frame, x * s, top / 2 + 0.61, 10.28, 0.79, top + 0.29, 0.8);
      box(panels, x * s, top / 2 + 0.61, 10.7, 0.58, top + 0.21, 0.08);
      box(stone, x * s, 0.72, 10.28, 0.95, 0.44, 0.98);
      box(
        rim,
        x * s,
        Math.min(top, x > 4 ? 5.89 : 7.98),
        10.28,
        0.82,
        0.11,
        0.92,
      );
    }
    bay(0, 4.42 * s, 2.4, 9.51);
    box(gold, 4.42 * s, 4.59, 9.64, 0.17, 0.32, 0.2);
  }
  box(frame, 0, 2.48, 9.53, 2.87, 4.1, 0.28);
  for (const s of [-1, 1]) {
    box(bronze, s * 0.62, 2.39, 9.72, 1.206, 3.83, 0.17);
    for (let j = 0; j < 4; j++) {
      box(oak, s * 0.62, 1.02 + j * 0.913, 9.83, 0.93, 0.78, 0.09);
      box(bronze, s * 0.62, 1.02 + j * 0.913, 9.887, 0.69, 0.58, 0.044);
    }
    box(gold, s * 0.14, 2.37, 9.947, 0.06, 0.56, 0.08);
  }
  for (let j = 0; j < 3; j++)
    box(
      rim,
      0,
      0.09 * (3 - j),
      10.51 + j * 0.41,
      13.38 + j * 0.72,
      0.18 * (3 - j),
      2.72,
    );
  roof(top + 1.07, 8.22, 16.15, 8.26, 0.89);
}
