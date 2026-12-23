"use client";

// You can pick the sun up. Where you put it down is the time, and if you push it behind the city, it's night. The same
// goes for the moon. The drawing of it is in the wallpaper, under London; this is the part you hold.

import { useEffect, useRef } from "react";
import { at as spot, set, useOS, view } from "./store";
import { clock, edges, height } from "./sun";

/** Left to right across the picture while it is up, as parts of the screen. The moon takes the same road at night. */
export function sky(hour: number, ahead: number, night: boolean) {
  const { up, down } = edges(ahead), day = down - up, dark = 24 - day;
  const t = night ? ((hour - down + 24) % 24) / dark : (hour - up) / day;
  const lift = night ? Math.sin(t * Math.PI) : Math.max(0, height(hour, ahead)) / 62;
  return { x: 0.33 + t * 0.55, y: 0.36 - (night ? lift * 0.25 : Math.sqrt(lift) * 0.3) };
}
const back = (x: number, ahead: number, night: boolean) => {
  const { up, down } = edges(ahead), day = down - up, t = Math.max(0.02, Math.min(0.98, (x - 0.33) / 0.55)), h = night ? (down + t * (24 - day)) % 24 : up + t * day;
  return Math.round(h * 4) / 4;
};
/** How far down the city is, where it hides whatever is behind it. */
const CITY = 0.52;

export function SunGrip({ hour, ahead, night }: { hour: number; ahead: number; night: boolean }) {
  const held = useOS((s) => s.held), p = held ?? sky(hour, ahead, night), end = useRef<(() => void) | null>(null);
  useEffect(() => () => end.current?.(), []);
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const v = view(), q = spot(e), ox = q.x / v.w - p.x, oy = q.y / v.h - p.y;
    const go = (m: PointerEvent) => {
      const n = spot(m), x = n.x / v.w - ox, y = Math.max(0.03, n.y / v.h - oy);
      if (y < CITY) return set({ held: { x, y }, theme: "auto", hour: back(x, ahead, night) });
      // behind the city: the other one comes up from the same place
      stop();
      const at = Math.max(0.42, Math.min(0.79, x));
      set({ held: { x: at, y: CITY + 0.1 }, theme: "auto", hour: back(at, ahead, !night) });
      setTimeout(() => set({ held: null }), 900);
    };
    const stop = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); document.documentElement.style.cursor = ""; end.current = null; };
    const up = () => { stop(); set({ held: null }); };
    end.current = stop;
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const step = (d: number) => set({ theme: "auto", hour: (hour + d + 24) % 24 });
  return (
    <div
      className="grip" role="slider" tabIndex={0} aria-label={night ? "The moon" : "The sun"} aria-valuemin={0} aria-valuemax={24} aria-valuenow={+hour.toFixed(2)} aria-valuetext={clock(hour)}
      data-held={held ? "" : undefined} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} onPointerDown={down}
      onKeyDown={(e) => { const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); step(d); } }}
    >
      {held && held.y < CITY ? <i>{clock(hour)}</i> : null}
    </div>
  );
}
