import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { edge, type Space as Room } from "./spaces";
export { floorRooms } from "./spaces";
export function interior(rooms: Room[], level: number) {
  const parts: T.BufferGeometry[] = [],
    walls: number[][] = [];
  const oak = "#925b38",
    trim = "#fff9ef",
    brass = "#c49557",
    dark = "#2d3943";
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const g = new T.BoxGeometry(w, h, d).toNonIndexed();
    g.deleteAttribute("uv");
    const rgb = new T.Color(color),
      data = new Float32Array(108);
    if (color === "#a9d9f2" || color === "#fffde7") rgb.multiplyScalar(2.3);
    for (let i = 0; i < data.length; i += 3) {
      const top = g.attributes.position.getY(i / 3) > 0;
      rgb
        .clone()
        .multiplyScalar(top ? 1 : h > 1 ? 0.68 : 0.84)
        .toArray(data, i);
    }
    g.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(g.translate(x, y, z));
  }
  for (const room of rooms) {
    const { x, z, w, d, type, color } = room,
      X = x + w / 2,
      Z = z + d / 2;
    const shade =
      "#" +
      new T.Color(color).lerp(new T.Color("#fff7ea"), 0.65).getHexString();
    box(X, -0.06, Z, w, 0.12, d, "#ded2be");
    box(X, 3.05, Z, w, 0.1, d, trim);
    for (let i = 0.7; i < w; i += 0.7)
      box(x + i, 0.001, Z, 0.006, 0.002, d, "#bbaa98");
    for (let i = 0.7; i < d; i += 0.7)
      box(X, 0.001, z + i, w, 0.002, 0.006, "#bbaa98");
    box(X, 2.97, Z, 0.34, 0.05, 0.34, brass);
    box(X, 2.91, Z, 0.29, 0.09, 0.29, "#fffde7");
    for (const axis of [0, 1])
      for (const side of [-1, 1]) {
        const { fixed, start, end, openings, exterior } = edge(
          room,
          rooms,
          axis,
          side,
        );
        function piece(
          t: number,
          y: number,
          len: number,
          height: number,
          depth: number,
          col: string,
          inset = 0,
        ) {
          const f = fixed - side * inset;
          box(
            axis ? f : t,
            y,
            axis ? t : f,
            axis ? depth : len,
            height,
            axis ? len : depth,
            col,
          );
        }
        function solid(a: number, b: number) {
          if (b - a < 0.001) return;
          const t = (a + b) / 2,
            len = b - a;
          piece(t, 1.5, len, 3, 0.065, shade, 0.033);
          piece(t, 0.07, len, 0.14, 0.03, oak, 0.078);
          piece(t, 2.92, len, 0.16, 0.055, trim, 0.088);
          piece(t, 2.826, len, 0.035, 0.04, "#c4b9aa", 0.08);
          walls.push(axis ? [fixed, a, fixed, b] : [a, fixed, b, fixed]);
        }
        let cursor = start;
        for (const { a, b } of openings.sort((a, b) => a.a - b.a)) {
          if (a < cursor) continue;
          solid(cursor, a);
          piece((a + b) / 2, 2.64, b - a, 0.72, 0.06, shade, 0.033);
          piece((a + b) / 2, 2.29, b - a + 0.1, 0.1, 0.11, oak, 0.055);
          for (const u of [a, b]) piece(u, 1.14, 0.075, 2.28, 0.12, oak, 0.06);
          piece((a + b) / 2, 0.007, b - a, 0.012, 0.1, oak, 0.05);
          cursor = b;
        }
        solid(cursor, end);
        if (exterior && !room.kind && end - start > 1.25) {
          const t = (start + end) / 2,
            len = Math.min(2.6, (end - start) * 0.65);
          piece(t, 1.65, len + 0.2, 1.74, 0.11, trim, 0.105);
          piece(t, 1.65, len, 1.55, 0.04, "#a9d9f2", 0.17);
          const horizon = 1.55 - Math.min(level * 0.07, 0.58);
          for (let j = 0; j < 8; j++) {
            const top = Math.max(0.9, horizon + 0.17 * Math.sin(j * 4 + fixed));
            piece(
              t + len * ((j + 0.5) / 8 - 0.5),
              (0.88 + top) / 2,
              len / 8,
              top - 0.88,
              0.02,
              j % 2 ? "#8da9b3" : "#c5b6a0",
              0.2,
            );
          }
          for (let j = -1; j <= 1; j++)
            piece(t + (j * len) / 2, 1.65, 0.055, 1.56, 0.05, dark, 0.22);
          for (const y of [0.89, 2.42, 2.08])
            piece(t, y, len, 0.05, 0.05, dark, 0.22);
          piece(t, 0.8, len + 0.3, 0.08, 0.28, trim, 0.21);
        }
      }
    if (room.kind) {
      const long = Math.max(w, d);
      for (let offset = 1.5; offset < long - 1; offset += 3) {
        box(
          w > d ? x + offset : X,
          2.95,
          d > w ? z + offset : Z,
          0.24,
          0.06,
          0.24,
          "#fffde7",
        );
      }
      if (room.kind === "lift") {
        for (const side of [-1, 1]) {
          box(
            X + side * w * 0.24,
            1.46,
            z + d - 0.11,
            w * 0.47,
            2.85,
            0.08,
            "#8899a6",
          );
          box(
            X + side * (w * 0.5 - 0.12),
            0.93,
            Z,
            0.05,
            0.07,
            d * 0.78,
            brass,
          );
        }
        // Floor indicator faces north into the cabin.
        const digits = String(level + 1);
        const scale = Math.min(1, w / 0.9);
        box(X, 1.62, z + d - 0.17, 0.64 * scale, 0.38, 0.05, "#102237");
        const masks = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
        for (const [i, digit] of [...digits].entries()) {
          const cx = X + ((digits.length - 1) / 2 - i) * 0.175 * scale;
          const segments = [
            [0, 1],
            [-1, 0.5],
            [-1, -0.5],
            [0, -1],
            [1, -0.5],
            [1, 0.5],
            [0, 0],
          ];
          segments.forEach(([dx, dy], bit) => {
            if (masks[Number(digit)] & (1 << bit))
              box(
                cx + dx * 0.055 * scale,
                1.62 + dy * 0.11,
                z + d - 0.201,
                (dx ? 0.014 : 0.108) * scale,
                dx ? 0.102 : 0.014,
                0.012,
                "#a9d9f2",
              );
          });
        }
      }
      if (room.kind === "stairs")
        for (let i = 0; i < 9; i++) {
          const height = 0.16 * (i + 1);
          box(
            X,
            height / 2,
            z + d * (0.39 + i * 0.07),
            w * 0.87,
            height,
            d * 0.07,
            i % 2 ? oak : "#b88b60",
          );
        }
      continue;
    }
    const before = parts.length;
    if (w > 2.5 && d > 2.6) {
      const a = x + 0.72,
        b = z + 0.56;
      if (type === 0 || type === 6) {
        box(a, 0.23, z + 1.12, 1.11, 0.42, 1.95, oak);
        box(a, 0.53, z + 1.12, 1.08, 0.2, 1.94, trim);
        box(a, 0.65, z + 1.4, 1.09, 0.09, 1.37, "#628597");
        box(a, 0.7, b - 0.12, 0.78, 0.18, 0.39, trim);
      } else if (type === 3) {
        box(a, 0.29, b, 1.12, 0.48, 0.76, "#627e76");
        box(a, 0.74, b - 0.34, 1.12, 0.49, 0.16, "#57726e");
        box(a, 0.55, b, 0.98, 0.14, 0.61, "#93aaa0");
        box(a - 0.27, 0.73, b, 0.35, 0.32, 0.19, brass);
        box(X, 0.012, Z, w * 0.46, 0.015, d * 0.38, "#a67859");
        box(X, 0.023, Z, w * 0.46 - 0.12, 0.01, d * 0.38 - 0.12, "#e0cdb3");
        if (w > 4 && d > 4) {
          for (let i = 1; i < 3; i++) {
            box(a + i * 1.08, 0.29, b, 1.08, 0.48, 0.76, "#627e76");
            box(a + i * 1.08, 0.74, b - 0.34, 1.08, 0.49, 0.16, "#57726e");
            box(a + i * 1.08, 0.55, b, 1.06, 0.14, 0.61, "#93aaa0");
          }
          box(a + 2.5, 0.73, b, 0.35, 0.32, 0.19, brass);
          for (const j of [-0.57, 0.57])
            for (const s of [-0.24, 0.24])
              box(X + j, 0.22, Z + s, 0.05, 0.4, 0.05, dark);
          box(X, 0.45, Z, 1.38, 0.08, 0.69, oak);
          box(X + 0.22, 0.52, Z, 0.32, 0.06, 0.22, trim);
          box(X + 0.19, 0.57, Z, 0.28, 0.04, 0.21, "#3a7773");
        }
      } else if (type === 2 || type === 1 || type === 7) {
        box(a, 0.44, b, 1.08, 0.87, 0.64, oak);
        box(a, 0.9, b, 1.13, 0.07, 0.68, trim);
        box(a, 0.94, b, 0.62, 0.025, 0.39, dark);
        box(a, 1.06, b - 0.21, 0.045, 0.27, 0.045, brass);
        box(a, 1.19, b - 0.13, 0.05, 0.05, 0.2, brass);
      } else {
        box(a, 0.76, b, 1, 0.09, 0.66, oak);
        for (const sx of [-0.42, 0.42])
          for (const sz of [-0.25, 0.25])
            box(a + sx, 0.36, b + sz, 0.055, 0.76, 0.055, dark);
      }
    }
    if (room.row === 1)
      for (const part of parts.slice(before))
        part.rotateY(Math.PI).translate(2 * X, 0, 2 * Z);
  }
  const mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  );
  function canWalk(x: number, z: number) {
    return (
      rooms.some(
        (r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d,
      ) &&
      !walls.some(
        ([a, b, c, d]) =>
          x > a - 0.115 && x < c + 0.115 && z > b - 0.115 && z < d + 0.115,
      )
    );
  }
  return { mesh, canWalk };
}
