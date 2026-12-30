import { designs } from "./designs";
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
    if (visible("Boundary") && c.walls.includes(side)) {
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
          edge(
            3,
            j,
            0.05,
            3.48,
            0.115,
            0.04,
            p.style === 1 ? "#c6ced8" : p.style ? dark : wood,
          );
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
    const firstPart = parts.length;
    const base = p.material.startsWith("Sand")
      ? "#e3c49f"
      : p.material.startsWith("Slate")
        ? "#68737d"
        : white;
    const trim = p.material.startsWith("Slate") ? "#c79968" : wood;
    const X = x + h / 2,
      Z = z + d / 2;
    if (p.style === 8) {
      const band = p.material.startsWith("Slate") ? "#546479" : base;
      function wing(
        cx: number,
        cz: number,
        w: number,
        depth: number,
        start: number,
        end: number,
      ) {
        const r = Math.min(w, depth) * 0.32;
        function slab(y: number, height: number, extra: number, color: string) {
          const a = w / 2 + extra,
            b = depth / 2 + extra,
            t = r + extra;
          const s = new T.Shape();
          s.moveTo(-a + t, -b);
          s.lineTo(a - t, -b);
          s.absarc(a - t, -b + t, t, -Math.PI / 2, 0, false);
          s.lineTo(a, b - t);
          s.absarc(a - t, b - t, t, 0, Math.PI / 2, false);
          s.lineTo(-a + t, b);
          s.absarc(-a + t, b - t, t, Math.PI / 2, Math.PI, false);
          s.lineTo(-a, -b + t);
          s.absarc(-a + t, -b + t, t, Math.PI, Math.PI * 1.5, false);
          add(
            new T.ExtrudeGeometry(s, {
              depth: height,
              bevelEnabled: false,
              curveSegments: 5,
            }).rotateX(-Math.PI / 2),
            color,
            cx,
            y,
            cz,
          );
        }
        for (let i = start; i < end; i++) {
          const y = i * 3.2;
          slab(y, 3.18, 0, sun ? (i < 4 ? "#739bac" : "#3377a1") : "#2f506b");
          slab(y + 2.92, 0.28, 0.33, band);
          slab(y + 0.09, 0.21, 0.04, "#193b56");
          for (const side of [-1, 1]) {
            for (const axis of [0, 1]) {
              const len = (axis ? depth : w) - 2 * r,
                n = Math.ceil(len / 1.25);
              for (let j = 0; j <= n; j++) {
                const along = len * (j / n - 0.5),
                  out = side * ((axis ? w : depth) / 2 + 0.02);
                box(
                  cx + (axis ? out : along),
                  y + 1.55,
                  cz + (axis ? along : out),
                  0.06,
                  2.78,
                  0.06,
                  "#bcd6e5",
                );
                if (j < n && (i + j) % 3 === 0)
                  box(
                    cx + (axis ? out : along + len / n / 2),
                    y + 1.93,
                    cz + (axis ? along + len / n / 2 : out),
                    axis ? 0.04 : (len / n) * 0.7,
                    0.92,
                    axis ? (len / n) * 0.7 : 0.04,
                    sun ? "#163852" : "#ffd98e",
                  );
              }
            }
            for (const sign of [-1, 1])
              for (let j = 1; j < 5; j++) {
                const a = (j * Math.PI) / 10;
                box(
                  cx + side * (w / 2 - r + Math.cos(a) * r),
                  y + 1.5,
                  cz + sign * (depth / 2 - r + Math.sin(a) * r),
                  0.048,
                  2.9,
                  0.048,
                  "#acc9d8",
                );
              }
          }
        }
        slab(end * 3.2, 0.5, 0.32, band);
      }
      const podium = Math.min(4, Math.floor(p.floors / 3));
      if (podium) wing(X, Z, h, d, 0, podium);
      wing(x + h * 0.32, z + d * 0.32, h * 0.64, d * 0.64, podium, p.floors);
      wing(x + h * 0.743, z + d * 0.51, h * 0.514, d * 0.98, podium, p.floors);
      box(X, 1.32, z + d + 0.07, h * 0.23, 2.64, 0.18, dark);
      box(X, 2.7, z + d + 0.48, h * 0.31, 0.14, 1.15, band);
    } else if (p.style === 9) {
      const red = "#a12b32",
        silver = "#8794a1",
        roof = p.floors * 3.2;
      for (let i = 0; i < p.floors; i++) {
        const y = i * 3.2;
        box(X, y + 1.6, Z, h, 3.2, d, i ? base : dark);
        box(X, y + 3, Z, h + 0.45, 0.42, d + 0.45, white);
        for (const s of [-1, 1])
          for (const axis of [0, 1]) {
            const len = axis ? d : h,
              n = axis ? 3 : 5;
            function face(
              t: number,
              Y: number,
              out: number,
              w: number,
              b: number,
              depth: number,
              col: string,
            ) {
              const v = s * ((axis ? h : d) / 2 + out);
              box(
                X + (axis ? v : t),
                y + Y,
                Z + (axis ? t : v),
                axis ? depth : w,
                b,
                axis ? w : depth,
                col,
              );
            }
            for (let j = 0; j < n; j++) {
              const a = len * ((j + 0.5) / n - 0.5),
                b = len / n;
              face(
                a,
                1.5,
                0.06,
                b * 0.65,
                i ? 1.55 : 2.67,
                0.15,
                sun ? "#2e4258" : glass,
              );
              for (const m of [-1, 0, 1])
                face(a + m * b * 0.31, 1.5, 0.15, 0.06, 1.58, 0.06, white);
              face(a, 1.93, 0.15, b * 0.66, 0.065, 0.06, white);
              if (j === 0 || j === n - 1) {
                face(a, 0.19, 0.35, b, 0.32, 0.84, white);
                face(a, 0.68, 0.73, b * 0.9, 0.67, 0.065, silver);
                face(a, 1.03, 0.73, b, 0.06, 0.09, dark);
              }
            }
            face(len * (0.5 - 1 / n), 1.6, 0.28, 0.19, 3.2, 0.68, red);
            face(-len * (0.5 - 1 / n), 1.6, 0.18, 0.19, 3.2, 0.44, silver);
          }
      }
      box(X, roof + 1, Z, h * 0.25, 2, d * 0.36, base);
      add(
        new T.ConeGeometry(1, 0.8, 4)
          .rotateY(Math.PI / 4)
          .scale(h * 0.22, 1, d * 0.3),
        red,
        X,
        roof + 2.35,
        Z,
      );
    } else if (p.style !== 0) {
      const style = p.style,
        accent = designs[style].accent,
        roof = 3.2 * p.floors,
        front = z + d;
      function balcony(a: number, y: number, w: number) {
        box(
          a,
          y + 0.05,
          front + 0.41,
          w,
          0.22,
          0.94,
          style === 5 ? accent : white,
        );
        for (let j = 0; j <= 10; j++)
          box(
            a + w * (j / 10 - 0.5),
            y + 0.6,
            front + 0.87,
            0.035,
            1,
            0.035,
            dark,
          );
        box(a, y + 1.1, front + 0.87, w, 0.055, 0.055, dark);
        for (const s of [-1, 1])
          box(a + (s * w) / 2, y + 1.1, front + 0.44, 0.05, 0.055, 0.88, dark);
      }
      for (let i = 0; i < p.floors; i++) {
        const y = i * 3.2;
        box(X, y + 1.6, Z, h, 3.2, d, base);
        box(X, y + 3.1, Z, h + 0.26, 0.2, d + 0.26, style === 7 ? dark : white);
        const bays = style >= 4 ? Math.max(4, p.units * 2) : 2,
          b = h / bays;
        for (let j = 0; j < bays; j++) {
          const a = x + (j + 0.5) * b,
            outer = j === 0 || j === bays - 1;
          const patio =
            i > 0 && style >= 4 && (outer || style === 5 || style === 6);
          const tall = patio || (!i && style === 6);
          const level = y + (tall ? 1.35 : 1.64),
            height = tall ? 2.48 : 1.57;
          const w = Math.min(b * 0.59, 2.35);
          for (const s of [-1, 1]) {
            const f = Z + (s * d) / 2;
            if (
              (style === 7 && !outer) ||
              (style === 4 && outer) ||
              (style === 6 && outer)
            )
              box(a, y + 1.54, f + s * 0.05, b * 0.95, 3.08, 0.13, accent);
            box(
              a,
              level,
              f + s * 0.14,
              w + 0.23,
              height + 0.24,
              0.15,
              style === 3 ? accent : white,
            );
            box(a, level, f + s * 0.225, w, height, 0.08, dark);
            for (const side of [-1, 1])
              box(
                a + side * w * 0.245,
                level,
                f + s * 0.275,
                w * 0.45,
                height - 0.13,
                0.04,
                style === 5 && sun ? "#267aa4" : glass,
              );
            if (style === 1)
              for (let n = -4; n <= 4; n++)
                box(
                  a + (w * n) / 10,
                  level,
                  f + s * 0.32,
                  0.045,
                  height,
                  0.05,
                  dark,
                );
          }
          if (patio) balcony(a, y, b * 0.85);
        }
        for (const s of [-1, 1]) {
          for (const j of [-1, 1]) {
            box(
              X + s * (h / 2 + 0.05),
              y + 1.6,
              Z + j * d * 0.25,
              0.14,
              1.94,
              d * 0.24,
              dark,
            );
            box(
              X + s * (h / 2 + 0.14),
              y + 1.6,
              Z + j * d * 0.25,
              0.05,
              1.78,
              d * 0.21,
              glass,
            );
          }
          if (style >= 4)
            box(
              X + s * (h / 2 + 0.09),
              y + 1.6,
              Z,
              0.27,
              3.2,
              d * 0.19,
              style === 5 ? "#23729b" : accent,
            );
          if (style === 7)
            for (let n = 0; n < 4; n++)
              box(
                X + s * (h * 0.48 - n * 0.12),
                y + 1.6,
                front + 0.98,
                0.065,
                3.2,
                0.1,
                "#dba44b",
              );
        }
        if (style === 3 || style === 6)
          box(X, y + 1.56, front + 0.1, h * 0.19, 3.12, 0.22, accent);
        box(
          X,
          y + 1.24,
          front + 0.25,
          Math.min(1.5, h * 0.16),
          2.46,
          0.13,
          i ? glass : dark,
        );
        if (i && style === 3) balcony(X, y, h * 0.31);
      }
      function hip(
        a: number,
        b: number,
        w: number,
        depth: number,
        y: number,
        rise: number,
        col: string,
      ) {
        const u = w / 2,
          v = depth / 2,
          r = Math.max(0, u - v);
        const points = [
          -u,
          0,
          v,
          u,
          0,
          v,
          r,
          rise,
          0,
          -u,
          0,
          v,
          r,
          rise,
          0,
          -r,
          rise,
          0,
          u,
          0,
          v,
          u,
          0,
          -v,
          r,
          rise,
          0,
          u,
          0,
          -v,
          -u,
          0,
          -v,
          -r,
          rise,
          0,
          u,
          0,
          -v,
          -r,
          rise,
          0,
          r,
          rise,
          0,
          -u,
          0,
          -v,
          -u,
          0,
          v,
          -r,
          rise,
          0,
        ];
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
        add(geo, col, a, y, b);
        box(a, y - 0.08, b, w, 0.17, depth, col);
      }
      if (style === 2 || style === 3) {
        const color = style === 2 ? accent : "#e9ca9d";
        hip(
          X,
          Z,
          h + 0.8,
          d + 0.8,
          roof + 0.15,
          Math.min(d * 0.25, 2.6),
          color,
        );
        const w = h * 0.27;
        for (const s of [-1, 1])
          box(
            X + s * w * 0.41,
            roof / 2,
            front + 1,
            0.34,
            roof,
            0.38,
            style === 2 ? "#947965" : accent,
          );
        hip(X, front + 0.3, w + 1, 2.6, roof + 0.18, 1, color);
        for (let j = 0; j < 3; j++)
          box(
            X,
            0.08 + j * 0.15,
            front + 0.8,
            w + 0.6 - j * 0.2,
            0.15,
            2 - j * 0.33,
            stone,
          );
      } else {
        box(
          X,
          roof + 0.04,
          Z,
          h + 0.45,
          0.22,
          d + 0.45,
          style === 7 ? dark : accent,
        );
        box(X, roof + 0.16, Z, h - 0.24, 0.05, d - 0.24, stone);
        if (style === 4)
          for (const j of [-1, 1]) {
            for (const s of [-1, 1])
              box(
                X + j * h * 0.26 + s * h * 0.09,
                roof + 0.9,
                Z,
                0.2,
                1.65,
                0.4,
                accent,
              );
            box(
              X + j * h * 0.26,
              roof + 1.75,
              Z,
              h * 0.26,
              0.18,
              d * 0.55,
              white,
            );
          }
        if (style >= 5) box(X, roof + 0.8, Z, h * 0.28, 1.44, d * 0.35, white);
      }
    } else {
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
    // Keep balconies, roof overhangs and porches inside the plot on tight sites.
    const building = parts.slice(firstPart);
    const bounds = new T.Box3();
    for (const part of building) {
      part.computeBoundingBox();
      bounds.union(part.boundingBox!);
    }
    const size = bounds.getSize(new T.Vector3());
    const sx = Math.min(1, L / size.x),
      sz = Math.min(1, W / size.z);
    const dx = Math.max(
      -L / 2 - bounds.min.x * sx,
      Math.min(0, L / 2 - bounds.max.x * sx),
    );
    const dz = Math.max(
      -W / 2 - bounds.min.z * sz,
      Math.min(0, W / 2 - bounds.max.z * sz),
    );
    for (const part of building) part.scale(sx, 1, sz).translate(dx, 0, dz);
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
