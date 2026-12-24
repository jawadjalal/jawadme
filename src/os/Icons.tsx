"use client";

// What sits on the desktop itself: folders, a pad of notes, and whatever you draw.

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { Go } from "./Go";
import { linkFor } from "./pages";
import type { AppId } from "./registry";
import { at as spot, get, open, rect, scale, set, useOS, view } from "./store";

type Item = { id: string; name: string; app: AppId; arg?: string; row?: number };
// him down the left edge, the work down the right
const LEFT = new Set(["me", "resume", "hypjam", "sites"]);
const ITEMS: Item[] = [
  { id: "hypjam", name: "Hypjam", app: "finder", arg: "hypjam", row: 0 },
  { id: "branding", name: "Branding", app: "finder", arg: "branding", row: 1 },
  { id: "posters", name: "Posters", app: "finder", arg: "posters", row: 2 },
  { id: "logos", name: "Logos", app: "finder", arg: "logos", row: 3 },
  { id: "ads", name: "Ads", app: "finder", arg: "ads", row: 4 },
  { id: "sites", name: "Websites", app: "finder", arg: "sites", row: 5 },
  { id: "3d", name: "3D", app: "finder", arg: "3d", row: 6 },
  { id: "me", name: "About me", app: "notes", arg: "hello" },
  { id: "resume", name: "Resume", app: "resume" },
];

/** A folder with three of the things in it sticking out of the top (public/os/peek.webp, a row for each folder). */
export const Fold = ({ row }: { row: number }) => (
  <span className="fold">
    <img src="/os/icons/folder.webp" alt="" width={128} height={128} fetchPriority="low" draggable={false} />
    {[0, 1, 2].map((c) => <i key={c} style={{ backgroundPosition: `${c * 50}% ${(row / 6) * 100}%` }} />)}
    <img src="/os/icons/folder.webp" alt="" width={128} height={128} fetchPriority="low" draggable={false} />
  </span>
);

export function Icons() {
  const [sel, setSel] = useState<string | null>(null), [off, setOff] = useState<Record<string, [number, number]>>({});
  const moved = useRef(false), box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setSel(null);
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, []);
  // one click is enough: nobody who has just arrived knows they are meant to press twice
  const go = (i: Item) => { setSel(i.id); open(i.app, i.arg); };
  const drag = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget, [ox, oy] = off[id] ?? [0, 0], { x: sx, y: sy } = spot(e);
    moved.current = false;
    let p: [number, number] = [ox, oy];
    const go = (m: PointerEvent) => {
      const q = spot(m);
      if (!moved.current && Math.hypot(q.x - sx, q.y - sy) < (m.pointerType === "touch" ? 9 : 4)) return;
      if (!moved.current) el.setPointerCapture(m.pointerId);
      moved.current = true;
      p = [ox + q.x - sx, oy + q.y - sy];
      el.style.translate = `${p[0]}px ${p[1]}px`;
    };
    const up = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (moved.current) setOff((o) => ({ ...o, [id]: p })); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  return (
    <ul className="icons" ref={box}>
      {ITEMS.map((i) => (
        <li key={i.id} data-left={LEFT.has(i.id) || undefined}>
          <Go
            to={linkFor(i.app, i.arg)}
            data-sel={sel === i.id || undefined} style={{ translate: off[i.id] ? `${off[i.id][0]}px ${off[i.id][1]}px` : undefined }}
            onPointerDown={(e) => drag(e, i.id)}
            go={() => { if (!moved.current) go(i); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); go(i); } }}
          >
            {i.row !== undefined ? <Fold row={i.row} /> : <span className="fold"><img src="/os/icons/paper.webp" alt="" width={128} height={128} fetchPriority="low" draggable={false} /></span>}
            <span className="nm">{i.name}</span>
          </Go>
        </li>
      ))}
    </ul>
  );
}

type Slip = { t: string; act?: string; go?: () => void };
const SLIPS: Slip[] = [
  { t: "Everything on here works.", act: "Draw on it", go: () => set({ pen: true }) },
  { t: "Drag the sun down behind London." },
  { t: "The pigeon is not a bug." },
  { t: "It’s quicker with \u2318K.", act: "Try it", go: () => set({ panel: "spotlight" }) },
  { t: "That’s the last note. What are you building?", act: "Book a call", go: () => { track("book_open", { src: "note" }); open("calendar"); } },
];

/** A pad of notes. Take hold of it and it swings; pull the corner and the top one goes in the bin. */
export function Sticky() {
  const [n, setN] = useState(0), pad = useRef<HTMLElement>(null), at = useRef<[number, number]>([0, 0]), going = useRef(false);
  if (n >= SLIPS.length) return null;

  const peel = () => {
    const el = pad.current?.querySelector<HTMLElement>(".slip.top"), bin = document.querySelector('[data-app="trash"]');
    if (!el || going.current) return;
    const next = () => { going.current = false; setN((x) => x + 1); };
    if (!bin || matchMedia("(prefers-reduced-motion: reduce)").matches) return next();
    going.current = true;
    const r = rect(el), b = rect(bin), x = b.x + b.w / 2 - r.x - r.w / 2, y = b.y - r.y - r.h / 2;
    const at_ = (k: number, lift: number, turn: number, s: number) => `translate3d(${x * k}px,${y * k * k - lift}px,0) rotate(${turn}deg) scale(${s})`;
    el.animate([
      { transform: "perspective(700px) rotate3d(1,-.7,0,0deg)", easing: "cubic-bezier(.4,0,.7,1)" },
      { transform: "perspective(700px) rotate3d(1,-.7,0,58deg)", offset: 0.24, easing: "ease-out" },
      { transform: at_(0.12, 70, -14, 0.96), offset: 0.42, easing: "ease-in-out" },
      { transform: at_(0.6, 60, 22, 0.66), offset: 0.72, easing: "ease-in" },
      { transform: at_(1, 0, -30, 0.14) },
    ], { duration: 1150, fill: "forwards" }).finished.then(() => { next(); set({ launching: "trash" }); setTimeout(() => get().launching === "trash" && set({ launching: null }), 640); }, next);
  };
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const el = e.currentTarget, [ox, oy] = at.current, { x: sx, y: sy } = spot(e);
    let px = sx, turn = 0, raf = 0;
    el.dataset.up = "1";
    el.setPointerCapture(e.pointerId);
    // it hangs from the pointer, so it leans away from where it is going and settles when it stops
    const swing = () => { turn *= 0.9; el.style.rotate = `${turn.toFixed(2)}deg`; raf = requestAnimationFrame(swing); };
    raf = requestAnimationFrame(swing);
    const go = (m: PointerEvent) => { const q = spot(m); turn = Math.max(-16, Math.min(16, turn + (px - q.x) * -0.22)); px = q.x; at.current = [ox + q.x - sx, oy + q.y - sy]; el.style.translate = `${at.current[0]}px ${at.current[1]}px`; };
    const up = () => { cancelAnimationFrame(raf); el.style.rotate = ""; delete el.dataset.up; removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  return (
    <aside className="pad" ref={pad} onPointerDown={drag} aria-label="Notes">
      {SLIPS.length - n > 2 ? <span className="slip s2" /> : null}
      {[n + 1, n].map((i) => { const s = SLIPS[i]; return s ? (
        <span key={i} className={`slip${i === n ? " top" : ""}`} inert={i !== n || undefined}>
          <span className="sheet-of">
            <span className="words">{s.t}{s.act ? <button className="u" onClick={s.go}>{s.act}</button> : null}</span>
          </span>
          <button className="curl" aria-label="Throw this note away" onClick={peel}><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M3 97C10 70 12 34 5 5c29 7 65 5 92-2z" /><path d="M12 80 80 12M13 62 62 13M12 44 44 12M9 27 27 9" /></svg></button>
        </span>
      ) : null; })}
    </aside>
  );
}

/** The pencil in the menu bar: draw on London. It rubs out when you ask it to, and is gone when you leave. */
export function Pen() {
  const on = useOS((s) => s.pen), ref = useRef<HTMLCanvasElement>(null), [drawn, setDrawn] = useState(false);
  const lines = useRef<[number, number, number][][]>([]);
  const paint = () => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d")!, v = view(), r = Math.min(devicePixelRatio * scale(), 2);
    c.width = v.w * r; c.height = v.h * r;
    g.scale(r, r);
    lines.current.forEach((l) => l.forEach((p, i) => i && seg(g, l, i)));
  };
  useEffect(() => {
    paint();
    addEventListener("resize", paint);
    return () => removeEventListener("resize", paint);
  }, []);
  const seg = (g: CanvasRenderingContext2D, l: [number, number, number][], i: number) => {
    const [x0, y0] = l[i - 1], [x1, y1, w] = l[i], [px, py] = l[i - 2] ?? l[i - 1];
    g.strokeStyle = "#121212"; g.lineCap = "round"; g.lineWidth = w;
    g.beginPath(); g.moveTo((px + x0) / 2, (py + y0) / 2); g.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); g.stroke();
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const g = e.currentTarget.getContext("2d")!, p0 = spot(e), l: [number, number, number][] = [[p0.x, p0.y, 2]];
    lines.current.push(l);
    e.currentTarget.setPointerCapture(e.pointerId);
    const go = (m: PointerEvent) => {
      for (const q of m.getCoalescedEvents?.().length ? m.getCoalescedEvents() : [m]) {
        const { x: qx, y: qy } = spot(q), [x, y, w] = l[l.length - 1], v = Math.hypot(qx - x, qy - y);
        if (v < 1.5) continue;
        const want = q.pointerType === "pen" ? 1 + q.pressure * 5 : Math.max(1.3, 4.4 - v * 0.11);
        l.push([qx, qy, w + (want - w) * 0.3]);
        seg(g, l, l.length - 1);
      }
    };
    const up = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); setDrawn(true); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  return (
    <>
      <canvas ref={ref} className="pen" data-on={on || undefined} onPointerDown={on ? down : undefined} aria-hidden="true" />
      {on ? (
        <div className="pen-bar panel" role="toolbar" aria-label="Drawing">
          <button className="btn" disabled={!drawn} onClick={() => { lines.current.pop(); paint(); setDrawn(lines.current.length > 0); }}>Undo</button>
          <button className="btn" disabled={!drawn} onClick={() => { lines.current = []; paint(); setDrawn(false); }}>Rub it out</button>
          <button className="btn pri" onClick={() => set({ pen: false })}>Done</button>
        </div>
      ) : null}
    </>
  );
}
