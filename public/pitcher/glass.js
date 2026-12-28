// Nine needs, nine vessels. One profile per glass drives the big scene and the small icons.
// Profile: right-hand edge from the foot up, as path commands in glass units (y grows upwards).
const G = {
  Customers: { y0: 9, p: [["M", 24, 0], ["C", 26, 34, 29, 52, 33, 72], ["C", 35, 80, 33, 88, 33, 98]] },
  Feedback: { y0: 13, k: 1.12, p: [["M", 15, 0], ["L", 20, 44]] },
  Advisors: { y0: 27, p: [["M", 24, 0], ["L", 24, 3], ["C", 8, 5, 4, 8, 4, 20], ["C", 30, 24, 40, 46, 34, 64], ["C", 31, 73, 25, 80, 23, 90]] },
  Introductions: { y0: 53, p: [["M", 23, 0], ["L", 23, 3], ["C", 6, 5, 3, 9, 3, 26], ["L", 3, 47], ["C", 22, 50, 37, 60, 39, 82]] },
  Cofounder: { y0: 8, handle: [27, 52, 50, 50, 50, 16, 27, 15], w: 7, p: [["M", 25, 0], ["C", 28, 1, 29, 4, 29, 8], ["L", 29, 64]] },
  "Early hires": { y0: 15, p: [["M", 27, 0], ["L", 31, 60]] },
  Interns: { y0: 9, k: 1.1, handle: [19, 33, 35, 34, 34, 16, 17, 16], w: 5, p: [["M", 31, 0], ["L", 33, 4], ["L", 12, 5], ["C", 18, 8, 23, 18, 23, 38]] },
  Partners: { y0: 47, p: [["M", 24, 0], ["L", 24, 3], ["C", 6, 5, 3, 9, 3, 24], ["L", 3, 41], ["C", 22, 45, 31, 58, 29, 76], ["C", 28, 88, 24, 96, 23, 106]] },
  Investment: { y0: 40, p: [["M", 21, 0], ["L", 21, 3], ["C", 6, 5, 3, 8, 3, 20], ["L", 3, 33], ["C", 13, 42, 17, 64, 16, 88], ["C", 16, 98, 15, 106, 14, 118]] },
};
const WALL = 3;
function sample(p) {
  const out = []; let x = 0, y = 0;
  for (const c of p) {
    if (c[0] !== "C") { [, x, y] = c; out.push([x, y]); continue; }
    const [, a, b, d, e, f, g] = c;
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; out.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * d + t * t * t * f, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g]); }
    x = f; y = g;
  }
  return out;
}
export const GLASS = {};
for (const [name, g] of Object.entries(G)) {
  const edge = sample(g.p), h = edge[edge.length - 1][1];
  const r = (y) => { for (let i = edge.length - 1; i > 0; i--) { const [r1, y1] = edge[i - 1], [r2, y2] = edge[i]; if (y >= y1 && y <= y2) return y2 === y1 ? r2 : r1 + ((r2 - r1) * (y - y1)) / (y2 - y1); } return edge[edge.length - 1][0]; };
  GLASS[name] = { name, h, y0: g.y0, k: g.k || 1, edge, handle: g.handle, w: g.w, r, inner: (y) => Math.max(1.5, r(y) - WALL) };
}
export const NEEDS = Object.keys(GLASS);

// outline and cavity as path data, y down, foot at 0
const f = (n) => Math.round(n * 10) / 10;
export function outline(g) { const R = g.edge.map(([r, y]) => [r, -y]); const L = [...R].reverse().map(([x, y]) => [-x, y]); return "M" + [...R, ...L].map(([x, y]) => f(x) + " " + f(y)).join("L") + "Z"; }
export function cavity(g, top = g.h, wave) {
  const R = []; const n = 14;
  for (let i = 0; i <= n; i++) { const y = g.y0 + ((top - g.y0) * i) / n; R.push([g.inner(y), -y]); }
  const w = g.inner(top), S = [];
  if (wave) for (let i = 1; i < 12; i++) { const x = w - (2 * w * i) / 12; S.push([x, -(top + wave(x, w))]); }
  return "M" + [...R, ...S, ...[...R].reverse().map(([x, y]) => [-x, y])].map(([x, y]) => f(x) + " " + f(y)).join("L") + "Z";
}
export const handlePath = (g) => { const [a, b, c, d, e, h, i, j] = g.handle; return `M${a} ${-b}C${c} ${-d} ${e} ${-h} ${i} ${-j}`; };

const cache = {};
export function icon(name, full, size = 26) {
  const key = name + !!full;
  if (!cache[key]) {
    const g = GLASS[name], s = Math.pow(74 / g.h, 0.62) ;
    cache[key] = `<g transform="translate(0 0) scale(${f(s * 100) / 100})">${g.handle ? `<path d="${handlePath(g)}" fill="none" stroke="var(--glass)" stroke-width="${g.w + 2}"/>` : ""}<path d="${outline(g)}" fill="var(--glass)"/>${full ? `<path d="${cavity(g, g.y0 + (g.h - g.y0) * 0.84)}" fill="var(--red)"/>` : `<path d="${cavity(g)}" fill="var(--glass-in)"/>`}</g>`;
  }
  return `<svg class="gl" width="${Math.round(size * 1.08)}" height="${size}" viewBox="-46 -92 101 94" aria-hidden="true">${cache[key]}</svg>`;
}

// the jug: foot at 0,0, lip points left
export const JUG = {
  h: 216, tip: [-54, -214],
  body: "M-29 0C-10 3 10 3 29 0C35-22 47-58 47-94C47-126 25-140 24-166C23.500-180 27-191 31-201C8-194-22-198-54-214C-40-194-26-184-25-166C-24-140-47-126-47-94C-47-58-35-22-29 0Z",
  mouth: "M31-201C10-211-22-213-54-214C-22-198 8-194 31-201Z",
  handle: "M27-190C66-208 86-176 80-146C75-122 58-108 44-100",
  shade: "M29 0C35-22 47-58 47-94C47-126 25-140 24-166C23.500-180 27-191 31-201C22-198 14-197.500 8-197.500C4-180 5-160 10-148C20-128 27-112 25-86C23-54 14-24 8 2C16 2 22 1 29 0Z",
  shine: "M-37-92C-37-112-27-128-21-142C-27-122-31-106-30-88C-29-62-25-42-21-22C-29-42-37-66-37-92Z",
};
export const jugSvg = (cls = "") => `<svg class="${cls}" viewBox="-58 -219 146 224" aria-hidden="true"><path d="${JUG.handle}" fill="none" stroke="var(--jug,#e3141b)" stroke-width="12"/><path d="${JUG.body}" fill="var(--jug,#e3141b)"/><path d="${JUG.mouth}" fill="var(--jug-in,#8c0a12)"/></svg>`;
