import { furnish } from "./furniture";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { edge, type Space as Room } from "./spaces";
export { floorRooms } from "./spaces";
export function interior(rooms: Room[], level: number) {
  const parts: T.BufferGeometry[] = [],
    walls: number[][] = [];
  const trim = "#fff9ef",
    dark = "#2d3943";
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    round = false,
  ) {
    const g = (
      round
        ? new T.CylinderGeometry(w / 2, w / 2, h, 28)
        : new T.BoxGeometry(w, h, d)
    ).toNonIndexed();
    g.deleteAttribute("uv");
    const rgb = new T.Color(color),
      data = new Float32Array(g.attributes.position.count * 3);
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
    const { x, z, w, d } = room,
      X = x + w / 2,
      Z = z + d / 2;
    const {
      wood: oak,
      metal: brass,
      wall: shade,
      look,
      floor,
      floorColor,
    } = room.decor;
    box(X, -0.06, Z, w, 0.12, d, floorColor);
    box(X, 3.05, Z, w, 0.1, d, trim);
    const grout =
      "#" + new T.Color(floorColor).multiplyScalar(0.62).getHexString();
    const pitch = floor === "Oak" ? 0.23 : floor === "Stone" ? 1.32 : 0.68;
    for (let i = pitch; i < w; i += pitch)
      box(x + i, 0.001, Z, 0.009, 0.002, d, grout);
    if (floor === "Oak") {
      for (let i = 0; i < w; i += pitch) {
        const span = Math.min(pitch, w - i);
        if (Math.round(i / pitch) % 3 === 1)
          box(
            x + i + span / 2,
            0.0005,
            Z,
            Math.max(0.001, span - 0.009),
            0.0005,
            d,
            "#" + new T.Color(floorColor).multiplyScalar(0.85).getHexString(),
          );
        for (let j = 1 + (Math.round(i / pitch) % 3) * 0.76; j < d; j += 2.6)
          box(x + i + span / 2, 0.002, z + j, span, 0.002, 0.009, grout);
      }
    } else
      for (let i = pitch; i < d; i += pitch)
        box(X, 0.001, z + i, w, 0.002, 0.009, grout);
    if (look === "sky" || look === "loft") {
      for (const side of [-1, 1]) {
        box(X + side * w * 0.32, 2.98, Z, 0.14, 0.04, d * 0.78, oak);
        box(X + side * w * 0.32, 2.95, Z, 0.066, 0.025, d * 0.76, "#fffde7");
      }
    } else {
      box(X, 2.97, Z, 0.34, 0.05, 0.34, brass);
      box(X, 2.91, Z, 0.29, 0.09, 0.29, "#fffde7");
    }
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
          piece(t, 2.826, len, 0.035, 0.04, brass, 0.08);
          if (look === "majlis") {
            piece(t, 0.51, len, 0.91, 0.035, oak, 0.082);
            piece(t, 1, len, 0.044, 0.05, brass, 0.095);
            for (let j = a + 0.23; j < b - 0.1; j += 0.59)
              piece(j, 0.53, 0.04, 0.81, 0.035, brass, 0.105);
          }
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
          if (look === "sky") {
            const length = end - start - 0.28;
            piece((start + end) / 2, 1.48, length, 2.59, 0.04, "#a9d9f2", 0.15);
            const n = Math.ceil(length / 0.43);
            for (let i = 0; i < n; i++) {
              const t = start + 0.14 + (length * (i + 0.5)) / n,
                h =
                  0.32 +
                  (0.54 + 0.39 * Math.cos(i * 8 + fixed)) *
                    (level > 6 ? 0.6 : 1.18);
              piece(
                t,
                0.19 + h / 2,
                length / n,
                h,
                0.025,
                i % 3 ? "#6888a2" : "#9ab2c1",
                0.18,
              );
              for (let row = 0.32; row < h; row += 0.27)
                piece(t, row, (length / n) * 0.55, 0.09, 0.02, "#d5e5f1", 0.21);
            }
            for (let i = 0; i <= n; i += 3)
              piece(
                start + 0.14 + (length * i) / n,
                1.48,
                0.055,
                2.64,
                0.055,
                oak,
                0.23,
              );
            for (const y of [0.21, 2.28, 2.77])
              piece((start + end) / 2, y, length, 0.064, 0.055, oak, 0.23);
            continue;
          }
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
    furnish(
      room,
      box,
      parts,
      !edge(room, rooms, 0, room.row === 1 ? 1 : -1).exterior,
    );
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
