// The genie, drawn: the window becomes a sheet of ruled paper and is pulled down the neck of the dock.

import type { Box } from "./store";

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.max(0, Math.min(1, t));

export function genie(from: Box, to: DOMRect, back: boolean): Promise<void> {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const c = document.createElement("canvas"), g = c.getContext("2d")!, r = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * r; c.height = innerHeight * r;
  c.className = "genie";
  (document.querySelector(".os") ?? document.body).append(c);
  g.scale(r, r);
  const css = getComputedStyle(document.querySelector(".os")!), ink = css.getPropertyValue("--ink"), paper = css.getPropertyValue("--paper");
  const end = to.top + to.height * 0.45, ax = to.left + to.width * 0.3, bx = to.right - to.width * 0.3, N = 40;

  // the sheet's edge at a height y: straight above, and pinched toward the icon as it nears the dock
  const edge = (y: number, k: number, a: number, b: number) => {
    const t = clamp((y - from.y) / (end - from.y)), s = t * t * (3 - 2 * t);
    return mix(a, b, s * k);
  };
  return new Promise((done) => {
    const T = 420, t0 = performance.now();
    const frame = (now: number) => {
      const raw = clamp((now - t0) / T), p = back ? 1 - raw : raw;
      // first it bends, then it slides
      const k = ease(clamp(p / 0.45)), s = ease(clamp((p - 0.22) / 0.78));
      const top = mix(from.y, end, s), bottom = Math.min(end, mix(from.y + from.h, end + from.h * 0.4, Math.max(s, k * 0.35)));
      g.clearRect(0, 0, innerWidth, innerHeight);
      const L: [number, number][] = [], R: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const y = mix(top, bottom, i / N);
        L.push([edge(y, k, from.x, ax), y]); R.push([edge(y, k, from.x + from.w, bx), y]);
      }
      g.beginPath();
      L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
      g.closePath();
      g.fillStyle = paper; g.fill();
      g.strokeStyle = ink; g.lineWidth = 1.6; g.lineJoin = "round"; g.stroke();
      g.lineWidth = 1; g.globalAlpha = 0.75;
      const rows = 15;
      for (let j = 1; j < rows; j++) {
        const f = (j / rows) * N, i = Math.floor(f), u = f - i, y = mix(L[i][1], L[Math.min(N, i + 1)][1], u);
        const a = mix(L[i][0], L[Math.min(N, i + 1)][0], u), b = mix(R[i][0], R[Math.min(N, i + 1)][0], u), w = b - a;
        const short = j === 1 ? 1 : 0.62 + ((j * 37) % 30) / 100;
        g.beginPath(); g.moveTo(a + (j === 1 ? 0 : w * 0.07), y); g.lineTo(a + w * (j === 1 ? 1 : short), y); g.stroke();
      }
      g.globalAlpha = 1;
      if (raw < 1) requestAnimationFrame(frame);
      else { c.remove(); done(); }
    };
    requestAnimationFrame(frame);
  });
}
