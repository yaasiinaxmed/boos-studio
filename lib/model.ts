import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { calc } from "./calc";
import { sides, type Land, type Layer, type Point } from "../types/land";
export function model(p: Land, sun: boolean) {
  const { length: L, width: W, height: H } = p,
    c = calc(p),
    { h, d, x, z } = c,
    visible = (s: Layer) => !p.hidden.includes(s);
  const parts: T.BufferGeometry[] = [];
  function add(
    g: T.BufferGeometry,
    color: string,
    X: number,
    Y: number,
    Z: number,
    r = 0,
  ) {
    const a = g.index ? g.toNonIndexed() : g;
    a.deleteAttribute("uv");
    a.computeVertexNormals();
    const rgb = new T.Color(color),
      colors = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    a.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(a.rotateY(r).translate(X - L / 2, Y, Z - W / 2));
  }
  function box(
    X: number,
    Y: number,
    Z: number,
    l: number,
    b: number,
    w: number,
    color: string,
    r = 0,
  ) {
    add(new T.BoxGeometry(l, b, w), color, X, Y, Z, r);
  }
  const white = "#fff9ed",
    dark = "#303b43",
    wood = "#ad673b",
    glass = sun ? "#456576" : "#ffcf86",
    stone = "#d4cabb";
  box(L / 2, -0.35, W / 2, L, 0.65, W, "#b1a38c");
  box(L / 2, -0.05, W / 2, L, 0.1, W, visible("Landscape") ? "#9bb774" : stone);
  let seed = 50;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function tree(X: number, Z: number, size: number) {
    add(new T.CylinderGeometry(0.07, 0.14, size, 7), "#785239", X, size / 2, Z);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        t = i / 10;
      add(
        new T.IcosahedronGeometry(size * (0.28 + rand() * 0.12), 0),
        ["#669342", "#84a84e", "#497943", "#a0b95d"][i % 4],
        X + Math.sin(a) * size * 0.32,
        size * (0.83 + t * 0.48),
        Z + Math.cos(a) * size * 0.32,
      );
    }
  }
  for (const side of sides) {
    const horizontal = side === "North" || side === "South",
      len = horizontal ? L : W,
      sign = side === "South" || side === "East" ? 1 : -1;
    function edge(
      t: number,
      y: number,
      inset: number,
      l: number,
      b: number,
      w: number,
      col: string,
    ) {
      const a = ((horizontal ? W : L) * (sign + 1)) / 2 - sign * inset;
      box(
        horizontal ? t : a,
        y,
        horizontal ? a : t,
        horizontal ? l : w,
        b,
        horizontal ? w : l,
        col,
      );
    }
    const road = p.roads.includes(side);
    if (road && visible("Roads")) {
      const start = p.roads.includes(horizontal ? "West" : "North") ? -4 : 0,
        end = len + (p.roads.includes(horizontal ? "East" : "South") ? 4 : 0);
      edge((end + start) / 2, -0.4, -2, end - start, 0.56, 4, "#747e89");
      edge(len / 2, -0.06, -0.4, len, 0.13, 0.8, "#d9d8d1");
      for (let i = 0.9; i < len; i += 2.6)
        edge(i, -0.11, -2.45, 1.2, 0.02, 0.09, "#f9f5dc");
      for (let i = 0.5; i < len; i += 1)
        edge(i, 0.012, -0.4, 0.018, 0.01, 0.78, "#a9aaa8");
    }
    if (visible("Boundary")) {
      const gate = c.gate === side;
      for (const [a, b] of gate
        ? [
            [0, 1.2],
            [4.8, len],
          ]
        : [[0, len]]) {
        edge((a + b) / 2, H / 2, 0.1, b - a, H, 0.2, "#ebe2d1");
        edge((a + b) / 2, H, 0.1, b - a, 0.08, 0.26, "#fff9ee");
        const n = Math.ceil((b - a) / 3);
        for (let i = 0; i <= n; i++)
          edge(
            0.14 + ((a + ((b - a) * i) / n) * (len - 0.28)) / len,
            H / 2,
            0.14,
            0.28,
            H + 0.2,
            0.28,
            "#f8f1e4",
          );
      }
      if (gate) {
        edge(3, H / 2, 0.13, 3.6, H, 0.12, dark);
        for (let j = 0.12; j < H; j += 0.17)
          edge(3, j, 0.05, 3.48, 0.115, 0.04, wood);
        edge(3, H / 2, 0.02, 0.07, H, 0.04, dark);
        const depth = Math.min(5, c.clearance[side]);
        edge(3, 0.023, depth / 2, 3.1, 0.045, depth, "#c2c6c7");
        if (depth >= 5) {
          edge(3, 0.51, 2.6, 1.85, 0.78, 4.12, "#f1f4f5");
          edge(3, 1.07, 2.8, 1.69, 0.55, 2.5, dark);
          edge(3, 1.39, 2.8, 1.65, 0.11, 2.23, "#fffefa");
          for (const i of [-1, 1])
            for (const j of [-1, 1])
              edge(
                3 + i * 0.9,
                0.33,
                2.6 + j * 1.32,
                0.18,
                0.6,
                0.6,
                "#252932",
              );
        }
      }
    }
  }
  if (visible("Landscape")) {
    for (const X of [1.35, L - 1.35])
      for (const Z of [1.35, W - 1.35]) {
        if (
          (X > x - 0.5 && X < x + h + 0.5 && Z > z - 0.5 && Z < z + d + 0.5) ||
          (c.gate &&
            {
              South: Z > W - 5 && X < 5,
              North: Z < 5 && X < 5,
              West: X < 5 && Z < 5,
              East: X > L - 5 && Z < 5,
            }[c.gate])
        )
          continue;
        tree(X, Z, 2.5 + rand() * 1.25);
      }
    if (c.clearance.South >= 2 && c.gate !== "East") {
      for (let i = L * 0.65; i < L - 2; i += 0.55)
        add(
          new T.DodecahedronGeometry(0.45 + rand() * 0.21),
          "#5e8837",
          i,
          0.46,
          W - 0.72,
        );
    }
    if (c.gate === "South")
      for (let i = z + d + 0.35; i < W - 0.5; i += 0.72)
        box(L / 2, 0.04, i, 1.6, 0.08, 0.58, stone);
  }
  if (visible("House")) {
    const base = p.material.startsWith("Sand")
      ? "#e3c49f"
      : p.material.startsWith("Slate")
        ? "#68737d"
        : white;
    const trim = p.material.startsWith("Slate") ? "#c79968" : wood;
    const X = x + h / 2,
      Z = z + d / 2;
    for (let i = 0; i < p.floors; i++) {
      const Y = i * 3.2;
      box(X, Y + 1.6, Z, h, 3.2, d, base);
      box(X, Y + 3.12, Z, h + 0.36, 0.3, d + 0.36, white);
      for (const s of [-1, 1]) {
        for (const j of [-1, 1]) {
          const A = X + j * h * 0.31,
            B = Z + s * (d / 2 + 0.035);
          box(A, Y + 1.49, B, h * 0.29, 2.48, 0.09, dark);
          for (let k = -1; k <= 1; k++)
            box(
              A + k * h * 0.092,
              Y + 1.49,
              B + s * 0.055,
              h * 0.085,
              2.28,
              0.03,
              glass,
            );
          const C = X + s * (h / 2 + 0.04),
            D = Z + j * d * 0.26;
          box(C, Y + 1.55, D, 0.1, 2.2, d * 0.32, dark);
          for (let k of [-1, 1])
            box(
              C + s * 0.06,
              Y + 1.55,
              D + k * d * 0.077,
              0.03,
              2,
              d * 0.14,
              glass,
            );
        }
        box(X, Y + 1.52, Z + s * (d / 2 + 0.05), h * 0.19, 3.04, 0.12, trim);
        for (let j = -6; j <= 6; j++)
          box(
            X + j * h * 0.014,
            Y + 1.52,
            Z + s * (d / 2 + 0.14),
            h * 0.006,
            3,
            0.08,
            "#754327",
          );
      }
      box(
        X,
        Y + 1.38,
        z + d + 0.21,
        i ? h * 0.135 : h * 0.105,
        2.7,
        0.1,
        i ? glass : dark,
      );
      if (!i) box(X + 0.32, 1.25, z + d + 0.3, 0.055, 1, 0.06, "#d2af74");
      else {
        box(X, Y + 0.08, z + d + 0.35, h * 0.92, 0.2, 0.85, white);
        for (let j = -10; j <= 10; j++)
          box(X + j * h * 0.045, Y + 0.62, z + d + 0.74, 0.04, 1, 0.04, dark);
        for (const t of [0.35, 1.12])
          box(X, Y + t, z + d + 0.74, h * 0.91, 0.055, 0.055, dark);
      }
    }
    const roof = p.floors * 3.2;
    box(X, roof + 0.1, Z, h, 0.12, d, "#c8c7bd");
    for (const s of [-1, 1]) {
      box(X, roof + 0.24, Z + s * (d / 2 - 0.1), h, 0.45, 0.2, white);
      box(X + s * (h / 2 - 0.1), roof + 0.24, Z, 0.2, 0.45, d, white);
    }
    box(X - h * 0.24, roof + 0.21, Z, h * 0.25, 0.15, d * 0.38, dark);
    for (let i = -1; i <= 1; i++)
      box(
        X - h * 0.24 + i * h * 0.077,
        roof + 0.3,
        Z,
        h * 0.07,
        0.05,
        d * 0.34,
        "#456276",
      );
  }
  if (visible("Drawings"))
    for (const { kind, a, b } of p.drawings) {
      function wall([u, v]: Point, [r, s]: Point) {
        box(
          (u + r) / 2,
          1.4,
          (v + s) / 2,
          Math.hypot(u - r, v - s),
          2.8,
          0.15,
          "#d9b98b",
          Math.atan2(v - s, r - u),
        );
      }
      if (kind === "Wall") wall(a, b);
      if (kind === "Room")
        for (const t of [a, b]) {
          wall(t, [a[0], b[1]]);
          wall(t, [b[0], a[1]]);
        }
    }
  const mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
