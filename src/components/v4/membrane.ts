// The ask's edge is a membrane, the same idea as soft trash: a ring of spring
// points around a rounded box. While a piece is dragged near, the edge facing
// it bulges out to meet it; when a piece is dropped in, the edge takes the hit
// and wobbles back. Drawn as one Catmull-Rom path, no blur.

/** Shared between the tiles (which drag) and the ask (which reacts). */
export const drag = { active: false, x: 0, y: 0 };

type Pt = { x: number; y: number; nx: number; ny: number; o: number; v: number };

const N = 112;
const K = 320; // spring to target
const C = 17; // damping
const L = 520; // neighbour coupling: keeps the edge smooth

export type Membrane = {
  resize(w: number, h: number): void;
  hit(px?: number, py?: number): void;
  wake(): void;
  destroy(): void;
};

export function membrane(path: SVGPathElement, host: HTMLElement, radius = 6): Membrane {
  let pts: Pt[] = [];
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  const still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function build(W: number, H: number) {
    w = W;
    h = H;
    const r = Math.min(radius, W / 2, H / 2);
    const straightW = W - 2 * r;
    const straightH = H - 2 * r;
    const arc = (Math.PI / 2) * r;
    const per = 2 * straightW + 2 * straightH + 4 * arc;
    const next: Pt[] = [];
    for (let i = 0; i < N; i++) {
      let s = (i / N) * per;
      let x = 0, y = 0, nx = 0, ny = 0;
      // top edge, left to right
      if (s < straightW) { x = r + s; y = 0; nx = 0; ny = -1; }
      else if ((s -= straightW) < arc) { const a = -Math.PI / 2 + s / r; x = W - r + Math.cos(a) * r; y = r + Math.sin(a) * r; nx = Math.cos(a); ny = Math.sin(a); }
      else if ((s -= arc) < straightH) { x = W; y = r + s; nx = 1; ny = 0; }
      else if ((s -= straightH) < arc) { const a = s / r; x = W - r + Math.cos(a) * r; y = H - r + Math.sin(a) * r; nx = Math.cos(a); ny = Math.sin(a); }
      else if ((s -= arc) < straightW) { x = W - r - s; y = H; nx = 0; ny = 1; }
      else if ((s -= straightW) < arc) { const a = Math.PI / 2 + s / r; x = r + Math.cos(a) * r; y = H - r + Math.sin(a) * r; nx = Math.cos(a); ny = Math.sin(a); }
      else if ((s -= arc) < straightH) { x = 0; y = H - r - s; nx = -1; ny = 0; }
      else { s -= straightH; const a = Math.PI + s / r; x = r + Math.cos(a) * r; y = r + Math.sin(a) * r; nx = Math.cos(a); ny = Math.sin(a); }
      const old = pts[i];
      next.push({ x, y, nx, ny, o: old ? old.o : 0, v: old ? old.v : 0 });
    }
    pts = next;
    draw();
  }

  function draw() {
    const n = pts.length;
    if (!n) return;
    const P = pts.map((p) => [p.x + p.nx * p.o, p.y + p.ny * p.o]);
    let d = `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}`;
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    path.setAttribute("d", d + "Z");
  }

  function step(dt: number) {
    const rect = host.getBoundingClientRect();
    const gx = drag.x - rect.left;
    const gy = drag.y - rect.top;
    // How near the dragged piece is to the box: 0 far away, 1 touching.
    const dx = Math.max(0 - gx, 0, gx - w);
    const dy = Math.max(0 - gy, 0, gy - h);
    const gap = Math.hypot(dx, dy);
    const near = drag.active ? Math.max(0, 1 - gap / 380) : 0;
    const inside = drag.active && gap === 0;
    const n = pts.length;
    let energy = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      let t = 0;
      if (near > 0) {
        const vx = gx - p.x, vy = gy - p.y;
        const dist = Math.hypot(vx, vy) || 1;
        const facing = Math.max(0, (vx * p.nx + vy * p.ny) / dist);
        t = 46 * near * near * facing * Math.exp(-(dist * dist) / (2 * 170 * 170));
      }
      if (inside) {
        // The piece is in: the edge nearest it swells round it, the rest breathes.
        const d = Math.hypot(gx - p.x, gy - p.y);
        t += 5 + 20 * Math.exp(-(d * d) / (2 * 110 * 110));
      }
      const lap = pts[(i - 1 + n) % n].o + pts[(i + 1) % n].o - 2 * p.o;
      const a = K * (t - p.o) - C * p.v + L * lap;
      p.v += a * dt;
      energy += Math.abs(p.v) + Math.abs(t - p.o);
    }
    for (const p of pts) p.o += p.v * dt;
    draw();
    return energy / n > 0.02 || drag.active;
  }

  function frame(t: number) {
    raf = 0;
    const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60;
    last = t;
    // Two substeps keep the coupled springs stable at 30 fps.
    const a = step(dt / 2);
    const b = step(dt / 2);
    if (a || b) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function wake() {
    if (still || raf || !pts.length) return;
    raf = requestAnimationFrame(frame);
  }

  return {
    resize: build,
    wake,
    /** A piece landed: the edge nearest the hit takes it, the rest ripples. */
    hit(px?: number, py?: number) {
      if (still) return;
      const rect = host.getBoundingClientRect();
      const hx = px === undefined ? w / 2 : px - rect.left;
      const hy = py === undefined ? 0 : py - rect.top;
      for (const p of pts) {
        const d = Math.hypot(p.x - hx, p.y - hy);
        p.v -= 150 * Math.exp(-(d * d) / (2 * 120 * 120)) + 40;
      }
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
    },
  };
}
