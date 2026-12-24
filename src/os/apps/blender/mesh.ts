// Meshes as Blender holds them: points, and faces that name three or more of them. Z is up.

import SUZANNE from "./suzanne.json";

export type Mesh = { v: number[]; f: number[][] };

const mesh = (): Mesh => ({ v: [], f: [] });
/** Adds `b` to `a`, moved by (x, y, z). */
function add(a: Mesh, b: Mesh, x = 0, y = 0, z = 0) {
  const n = a.v.length / 3;
  for (let i = 0; i < b.v.length; i += 3) a.v.push(b.v[i] + x, b.v[i + 1] + y, b.v[i + 2] + z);
  for (const f of b.f) a.f.push(f.map((k) => k + n));
  return a;
}
/** A profile of [radius, height] points spun round the Z axis. A radius of nothing closes the end. */
function lathe(profile: [number, number][], seg = 32): Mesh {
  const m = mesh(), rows: number[][] = [];
  for (const [r, z] of profile) {
    const row: number[] = [];
    for (let i = 0; i < (r ? seg : 1); i++) { const a = (i / seg) * Math.PI * 2; row.push(m.v.length / 3); m.v.push(r * Math.cos(a), r * Math.sin(a), z); }
    rows.push(row);
  }
  for (let j = 0; j < rows.length - 1; j++) {
    const lo = rows[j], hi = rows[j + 1];
    for (let i = 0; i < seg; i++) {
      const n = (i + 1) % seg;
      if (lo.length === 1) m.f.push([lo[0], hi[n], hi[i]]);
      else if (hi.length === 1) m.f.push([lo[i], lo[n], hi[0]]);
      else m.f.push([lo[i], lo[n], hi[n], hi[i]]);
    }
  }
  return m;
}
const box = (x: number, y: number, z: number): Mesh => ({
  v: [-x, -y, -z, x, -y, -z, x, y, -z, -x, y, -z, -x, -y, z, x, -y, z, x, y, z, -x, y, z],
  f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
});
/** A ring in the XY plane. `turn` is how much of the circle, in radians. */
function torus(R: number, r: number, turn = Math.PI * 2, seg = 40, side = 12): Mesh {
  const m = mesh(), whole = turn > 6.2, n = whole ? seg : seg + 1;
  for (let i = 0; i < n; i++) {
    const a = (i / seg) * turn;
    for (let j = 0; j < side; j++) { const b = (j / side) * Math.PI * 2, d = R + r * Math.cos(b); m.v.push(d * Math.cos(a), d * Math.sin(a), r * Math.sin(b)); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < side; j++) {
    const a = i * side, b = ((i + 1) % n) * side, k = (j + 1) % side;
    m.f.push([a + j, b + j, b + k, a + k]);
  }
  return m;
}
/** Stand a ring up, from the XY plane into the XZ plane, turned so that half a ring makes a handle. */
const stand = (m: Mesh) => { for (let i = 0; i < m.v.length; i += 3) { const x = m.v[i], y = m.v[i + 1], z = m.v[i + 2]; m.v[i] = y; m.v[i + 1] = -z; m.v[i + 2] = -x; } return m; };

function ico(r: number): Mesh {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const mid = new Map<string, number>();
  const half = (a: number, b: number) => { const k = a < b ? `${a},${b}` : `${b},${a}`; let i = mid.get(k); if (i === undefined) { i = v.push(v[a].map((x, j) => (x + v[b][j]) / 2)) - 1; mid.set(k, i); } return i; };
  f = f.flatMap(([a, b, c]) => { const x = half(a, b), y = half(b, c), z = half(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; });
  v = v.map((p) => { const l = Math.hypot(...p); return p.map((x) => (x / l) * r); });
  return { v: v.flat(), f };
}

function sword(): Mesh {
  const m = mesh();
  // the blade: a long flat diamond with an edge down each side
  const out: [number, number][] = [[-0.19, -0.6], [-0.16, 1.55], [0, 2.05], [0.16, 1.55], [0.19, -0.6]];
  const blade = mesh();
  for (const [x, z] of out) blade.v.push(x, 0, z);
  blade.v.push(0, -0.06, -0.6, 0, -0.05, 1.55, 0, 0.06, -0.6, 0, 0.05, 1.55);
  blade.f = [[0, 5, 6, 1], [1, 6, 2], [6, 3, 2], [5, 4, 3, 6], [1, 8, 7, 0], [2, 8, 1], [2, 3, 8], [8, 3, 4, 7], [0, 7, 4, 5]];
  add(m, blade);
  add(m, box(0.55, 0.11, 0.08), 0, 0, -0.68);
  add(m, lathe([[0, -1.5], [0.11, -1.5], [0.095, -0.76], [0, -0.76]], 14));
  add(m, lathe([[0, -1.76], [0.12, -1.72], [0.17, -1.6], [0.12, -1.48], [0, -1.46]], 16));
  return m;
}
const mug = () => add(lathe([[0, -0.95], [0.66, -0.95], [0.78, -0.86], [0.82, 0.9], [0.77, 0.95], [0.72, 0.9], [0.68, -0.72], [0, -0.78]], 40), stand(torus(0.46, 0.115, Math.PI, 24)), 0.78, 0, 0.02);

const ring = (n: number, r: number, f: (a: number) => [number, number] = (a) => [r * Math.cos(a), r * Math.sin(a)]) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));

export const SHAPES = {
  Plane: (): Mesh => ({ v: [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], f: [[0, 1, 2, 3]] }),
  Cube: () => box(1, 1, 1),
  Circle: (): Mesh => ({ v: ring(32, 1).flatMap(([x, y]) => [x, y, 0]), f: [Array.from({ length: 32 }, (_, i) => i)] }),
  "UV Sphere": () => lathe(Array.from({ length: 17 }, (_, i): [number, number] => { const a = (i / 16) * Math.PI - Math.PI / 2; return [i === 0 || i === 16 ? 0 : Math.cos(a), Math.sin(a)]; })),
  "Ico Sphere": () => ico(1),
  Cylinder: () => lathe([[0, -1], [1, -1], [1, 1], [0, 1]]),
  Cone: () => lathe([[0, -1], [1, -1], [0, 1]]),
  Torus: () => torus(1, 0.25, Math.PI * 2, 48),
  Monkey: (): Mesh => ({ v: [...SUZANNE.v], f: SUZANNE.f.map((f) => [...f]) }),
  Sword: sword,
  Mug: mug,
};
export type Shape = keyof typeof SHAPES;
export const MESHES: Shape[] = ["Plane", "Cube", "Circle", "UV Sphere", "Ico Sphere", "Cylinder", "Cone", "Torus", "Monkey"];
export const MINE: Shape[] = ["Sword", "Mug"];
