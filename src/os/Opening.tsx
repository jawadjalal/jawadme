"use client";

// The first five seconds. The page is a clean sheet, and a pencil shades London in, corner to corner. Then the machine
// arrives on top of it. It happens once a visit, and not at all for anyone who asked for less movement.

import { useEffect, useRef } from "react";

const TIME = 1500;
/** "0" is a machine that was already on, so there is nothing to uncover. */
const booted = (how = "1") => { document.documentElement.dataset.booted ||= how; };

/** The drawing the stylesheet picked for this screen, decoded, so the pencil never uncovers a blank. */
async function drawn() {
  const el = document.querySelector(".scene");
  const urls = [...(el ? getComputedStyle(el).backgroundImage : "").matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]);
  for (const u of urls) { const i = new Image(); i.src = u; try { await i.decode(); return; } catch {} }
}

/** Back and forth across the sheet at the slope the shading has, from the top left to the bottom right. */
function road(w: number, h: number) {
  const out: [number, number][] = [], n = Math.round((w + h) / Math.max(150, (w + h) / 15)), pad = 60;
  for (let i = 0; i <= n; i++) {
    const s = -pad + ((w + h + pad * 2) * i) / n; // the line x + y = s
    const top: [number, number] = s < w + pad ? [s + pad, -pad] : [w + pad, s - w - pad], foot: [number, number] = s < h + pad ? [-pad, s + pad] : [s - h - pad, h + pad];
    out.push(...(i % 2 ? [foot, top] : [top, foot]));
  }
  const at = [0];
  for (let i = 1; i < out.length; i++) at.push(at[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { out, at, all: at[at.length - 1] };
}

export function Opening() {
  const ref = useRef<HTMLCanvasElement>(null), pencil = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let seen = false, raf = 0, off = false;
    try { seen = !!sessionStorage.getItem("booted"); sessionStorage.setItem("booted", "1"); } catch {}
    if (seen || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return booted("0");
    const c = ref.current!, g = c.getContext("2d")!, w = innerWidth, h = innerHeight, k = w * h > 900_000 ? 0.5 : 0.75;
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    g.scale(k, k);
    g.fillStyle = getComputedStyle(c).backgroundColor;
    g.fillRect(0, 0, w, h);
    c.style.background = "none";
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    const { out, at, all } = road(w, h), fat = (w + h) / 26;
    // a pencil's edge is many edges
    const hairs = Array.from({ length: 9 }, (_, i) => ({ o: (i / 8 - 0.5) * fat * 1.75, w: i % 8 ? fat * 0.34 : 2 + (i % 3) }));
    const point = (d: number): [number, number, number] => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [out[i - 1][0] + (out[i][0] - out[i - 1][0]) * t, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * t, i]; };
    let last = 0, from = 0;
    const tick = (now: number) => {
      from ||= now;
      const t = Math.min(1, (now - from) / TIME), to = all * (t < 0.5 ? 2 * t * t * 0.9 + 0.1 * t : 1 - (2 - 2 * t) ** 2 * 0.45 - 0.05 * (1 - t));
      let d = last;
      while (d < to) {
        const [x0, y0, i] = point(d), next = Math.min(to, d + 90, at[i] > d + 0.01 ? at[i] : to), [x1, y1] = point(next);
        for (const q of hairs) { g.lineWidth = q.w; g.beginPath(); g.moveTo(x0 + q.o * 0.7, y0 + q.o * 0.7); g.lineTo(x1 + q.o * 0.7, y1 + q.o * 0.7); g.stroke(); }
        d = next > d ? next : to;
      }
      last = to;
      const [x, y] = point(to);
      pencil.current!.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if (t > 0.86) booted();
      if (t < 1) raf = requestAnimationFrame(tick);
      else c.parentElement!.dataset.done = "1";
    };
    Promise.race([drawn(), new Promise((r) => setTimeout(r, 2500))]).then(() => { if (!off) raf = requestAnimationFrame(tick); });
    // whatever happens above, the machine turns on
    const safe = setTimeout(() => booted("0"), 5000);
    return () => { off = true; cancelAnimationFrame(raf); clearTimeout(safe); };
  }, []);
  return (
    <div className="boot" aria-hidden="true">
      <canvas ref={ref} />
      <svg ref={pencil} width="190" height="190" viewBox="0 0 190 190" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M2 188 14 150 40 176z" /><path d="M2 188l5-15 9 9z" fill="var(--ink)" /><path d="M14 150 146 18l26 26L40 176c-3-6-7-7-10-6 0-4-2-8-7-8 1-5-3-9-9-12z" /><path d="M23 162 155 27M30 170 163 35" /><path d="M146 18l9-9c5-5 11-5 16 0l10 10c5 5 5 11 0 16l-9 9z" fill="var(--ink)" />
      </svg>
    </div>
  );
}
