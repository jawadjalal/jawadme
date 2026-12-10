"use client";

// The footer's world: a dotted globe rising from the bottom edge, turning slowly, with London marked. Drag turns it.
// Ported from the hypJam r5 landing's globe.

import { useEffect, useRef } from "react";
import { LAND } from "./land";

const ll = (lat: number, lon: number): [number, number, number] => {
  lat *= Math.PI / 180;
  lon *= Math.PI / 180;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
};
const LONDON = ll(51.5, -0.12);

export function Globe() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const world = wrap.current!, gcv = cv.current!, gx = gcv.getContext("2d")!;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lb = Uint8Array.from(atob(LAND), (c) => c.charCodeAt(0)), GW = 480, GH = 240, DOTS: [number, number, number][] = [];
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        if ((lb[i >> 3] >> (i & 7)) & 1) {
          const lon = ((-180 + (x + 0.5) * 0.75) * Math.PI) / 180, lat = ((90 - (y + 0.5) * 0.75) * Math.PI) / 180;
          DOTS.push([Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]);
        }
      }
    let rot = -0.3, gDrag: { x: number; r: number } | null = null, raf = 0;
    const onDown = (e: PointerEvent) => {
      gDrag = { x: e.clientX, r: rot };
      world.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (gDrag) rot = gDrag.r - (e.clientX - gDrag.x) / (gcv.clientWidth * 0.46);
    };
    const onUp = () => (gDrag = null);
    world.addEventListener("pointerdown", onDown);
    world.addEventListener("pointermove", onMove);
    world.addEventListener("pointerup", onUp);
    const draw = (T: number) => {
      raf = requestAnimationFrame(draw);
      const r0 = world.getBoundingClientRect();
      if (r0.bottom < 0 || r0.top > innerHeight) return;
      const dpr = Math.min(2, devicePixelRatio || 1), W = gcv.clientWidth, H = gcv.clientHeight;
      if (gcv.width !== Math.round(W * dpr)) {
        gcv.width = Math.round(W * dpr);
        gcv.height = Math.round(H * dpr);
      }
      gx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gx.clearRect(0, 0, W, H);
      const mob = W < 760, Rr = mob ? W * 0.95 : Math.min(W * 0.44, 640), cx = W / 2, cy = (mob ? 150 : 170) + Rr;
      if (!gDrag && !RM) rot += 0.0004;
      const tilt = -0.5, cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
      const Pj = (v: [number, number, number]) => {
        const x = v[0] * cr + v[2] * sr, z0 = -v[0] * sr + v[2] * cr;
        const y = v[1] * ct - z0 * st, z = v[1] * st + z0 * ct;
        return [cx + x * Rr, cy - y * Rr, z];
      };
      const g = gx.createRadialGradient(cx, cy - Rr, 0, cx, cy - Rr, Rr * 0.9);
      g.addColorStop(0, "rgba(30,80,255,.10)");
      g.addColorStop(1, "rgba(30,80,255,0)");
      gx.fillStyle = g;
      gx.beginPath();
      gx.arc(cx, cy, Rr * 1.02, 0, Math.PI * 2);
      gx.fill();
      gx.strokeStyle = "rgba(244,244,242,.10)";
      gx.lineWidth = 1;
      gx.beginPath();
      gx.arc(cx, cy, Rr, 0, Math.PI * 2);
      gx.stroke();
      const ds = mob ? 1.3 : 1.6;
      for (const d of DOTS) {
        const p = Pj(d);
        if (p[2] <= 0 || p[1] > H + 4) continue;
        gx.fillStyle = "rgba(200,203,209," + (0.08 + 0.55 * p[2]).toFixed(3) + ")";
        gx.fillRect(p[0] - ds / 2, p[1] - ds / 2, ds, ds);
      }
      const p = Pj(LONDON);
      if (p[2] > 0) {
        const ph = RM ? 0.4 : (T * 0.0005) % 1;
        gx.strokeStyle = "rgba(30,80,255," + (1 - ph).toFixed(3) + ")";
        gx.lineWidth = 1.25;
        gx.beginPath();
        gx.arc(p[0], p[1], 4 + ph * 22, 0, Math.PI * 2);
        gx.stroke();
        gx.fillStyle = "#1E50FF";
        gx.fillRect(p[0] - 3.5, p[1] - 3.5, 7, 7);
        gx.font = '500 11px "Geist Mono", ui-monospace, monospace';
        gx.textBaseline = "middle";
        const t = "LONDON", w = gx.measureText(t).width + 14, lx = p[0] - w / 2, ly = p[1] + 26;
        gx.fillStyle = "#F4F4F2";
        gx.fillRect(lx, ly - 10, w, 20);
        gx.fillStyle = "#0A0A0B";
        gx.fillText(t, lx + 7, ly + 0.5);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      world.removeEventListener("pointerdown", onDown);
      world.removeEventListener("pointermove", onMove);
      world.removeEventListener("pointerup", onUp);
    };
  }, []);
  return (
    <div className="world" ref={wrap}>
      <canvas ref={cv} role="img" aria-label="A globe, turning, with London marked" />
    </div>
  );
}
