"use client";

// The pigeon. It sits on whatever is in front of you, and leaves if you touch it.

import { useCallback, useEffect, useRef, useState } from "react";
import { get, rect, useOS, view } from "./store";

type Spot = { x: number; y: number; on?: string };
const W = 40, H = 34;

/** Places to stand: along the top of the window in front, the back of the bench, the far lamp, the end of the dock. */
function perch(avoid?: string): Spot {
  const v = view(), s = get(), k = Math.max(v.w / 1440, v.h / 900);
  const at = (x: number, y: number) => ({ x: v.w / 2 + (x - 720) * k - W / 2, y: v.h - (900 - y) * k - H });
  const w = s.wins.find((q) => q.id === s.front && !q.min && !q.closing);
  if (w && w.app !== "alert" && w.y > 70 && avoid !== "win") return { x: w.x + w.w * (0.55 + Math.random() * 0.35), y: w.y - H + 3, on: "win" };
  const all: Spot[] = [{ ...at(428, 773), on: "bench" }, { ...at(1381, 634), on: "lamp" }];
  const bar = document.querySelector(".dock-bar"), dock = bar && rect(bar);
  if (dock) all.push({ x: dock.x + dock.w - 78, y: dock.y - H + 2, on: "dock" });
  // The desktop icons run down the right side, so on a short screen the lamp is behind them.
  const free = all.filter((p) => p.on !== avoid && (p.on !== "lamp" || p.y > 450));
  return free[Math.floor(Math.random() * free.length)];
}

export function Bird() {
  const front = useOS((s) => { const w = s.wins.find((q) => q.id === s.front); return w ? `${w.id} ${w.x} ${w.y} ${w.w} ${w.min}` : ""; });
  const mode = useOS((s) => s.mission || s.pen);
  const [p, setP] = useState<Spot | null>(null), [fly, setFly] = useState(false), [left, setLeft] = useState(false), [peck, setPeck] = useState(0), [say, setSay] = useState<string | null>(null);
  const now = useRef<Spot | null>(null), t = useRef(0);
  const go = useCallback((avoid?: string) => {
    const to = perch(avoid);
    if (now.current) { setLeft(to.x < now.current.x); setFly(true); clearTimeout(t.current); t.current = window.setTimeout(() => setFly(false), 1150); }
    now.current = to;
    setP(to);
  }, []);

  // it turns up after a moment, from off the left of the screen
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { go(); return; }
    now.current = { x: -80, y: 180 };
    setP(now.current);
    const a = setTimeout(() => go(), 2600);
    const b = setInterval(() => (Math.random() < 0.72 ? setPeck((n) => n + 1) : setLeft((l) => !l)), 4200);
    return () => { clearTimeout(a); clearInterval(b); clearTimeout(t.current); };
  }, [go]);

  // its perch has moved
  const seen = useRef(front);
  useEffect(() => {
    if (seen.current === front) return;
    seen.current = front;
    if (now.current?.on !== "win" && Math.random() < 0.5) return;
    const a = setTimeout(() => go(), 260);
    return () => clearTimeout(a);
  }, [front, go]);

  if (!p || mode) return null;
  return (
    <button
      className="bird" data-fly={fly || undefined} style={{ transform: `translate(${p.x}px,${p.y}px)`, zIndex: fly || p.on === "win" ? 6000 : 1 }} aria-label="A pigeon"
      onClick={() => { setSay(["Coo.", "Coo!", "Oi."][Math.floor(Math.random() * 3)]); setTimeout(() => setSay(null), 900); setTimeout(() => go(now.current?.on), 420); }}
    >
      <span className="turn" data-left={left || undefined}>
        <svg key={fly ? "f" : `p${peck}`} className={fly ? "flap" : peck ? "peck" : ""} viewBox="0 0 48 40" width={W + 8} height={H + 6} aria-hidden="true">
          <g className="stand">
            <path d="M21 31l-1.5 7M27 31l.5 7M17.5 38h5M25.5 38h5" className="leg" />
            <path className="bod" d="M1.5 30.5C6 28 10 23.5 13.5 18.5 17 13 23 12.5 28 10.5c1.2-4.8 4-8 8.2-8 3.3 0 5.3 2 5.9 4.7l4.2 2-4.1 1.4c-.4 2.7.6 5.3.2 8.9C41.6 26.5 35 32 27.5 32c-4.5 0-8-1-11-2.2C12 31.7 6 32.3 1.5 30.5z" />
            <path className="cut" d="M15 25.5c5 3 12 2.5 17-3M18 21.5c4 2 8.5 1.5 12-1.5M37.8 6.7v.1M33 14.5c2.5 1.5 5.5 1.5 8 0" />
          </g>
          <g className="air">
            <path className="bod" d="M2 24c5-.5 9-2.5 13-4 5-2 11-2.5 17-3.5 1.5-4 4.3-5.5 7-5.2 2.5.3 4 2 4.3 3.9l3.7 1.6-3.7 1.3c-.8 4.5-6 8.5-13.3 9.4-8 1-14-.5-18-.5-4 0-7 .5-10-3z" />
            <path className="bod up" d="M17 20C13 13 11 7 12 .5c8 2.5 15 9 17.5 17z" />
            <path className="bod down" d="M16 22c-1 6-1 11 1.5 16.5C25 35 30 29 31 22z" />
          </g>
        </svg>
      </span>
      {say ? <i>{say}</i> : null}
    </button>
  );
}
