"use client";

// What sits on the desktop itself: files, a sticky note, and whatever you draw.

import { useEffect, useRef, useState } from "react";
import { open, set, useOS } from "./store";
import type { AppId } from "./registry";
import { Glyph } from "./art";

type Item = { id: string; name: string; pic: string; app: AppId; arg?: string; shot?: boolean };
const ITEMS: Item[] = [
  { id: "ads", name: "Ads", pic: "/os/icons/folder.webp", app: "finder", arg: "ads" },
  { id: "sites", name: "Websites", pic: "/os/icons/folder.webp", app: "finder", arg: "sites" },
  { id: "3d", name: "3D", pic: "/os/icons/folder.webp", app: "finder", arg: "3d" },
  { id: "me", name: "About me", pic: "/os/icons/paper.webp", app: "notes", arg: "hello" },
];

export function Icons() {
  const [sel, setSel] = useState<string | null>(null), [off, setOff] = useState<Record<string, [number, number]>>({});
  const moved = useRef(false), box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setSel(null);
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, []);
  const go = (i: Item) => { open(i.app, i.arg); setSel(null); };
  const drag = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget, [ox, oy] = off[id] ?? [0, 0], sx = e.clientX, sy = e.clientY;
    moved.current = false;
    let p: [number, number] = [ox, oy];
    const go = (m: PointerEvent) => {
      if (!moved.current && Math.hypot(m.clientX - sx, m.clientY - sy) < 4) return;
      moved.current = true;
      p = [ox + m.clientX - sx, oy + m.clientY - sy];
      el.style.translate = `${p[0]}px ${p[1]}px`;
    };
    const up = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); if (moved.current) setOff((o) => ({ ...o, [id]: p })); };
    addEventListener("pointermove", go); addEventListener("pointerup", up);
  };
  return (
    <ul className="icons" ref={box}>
      {ITEMS.map((i) => (
        <li key={i.id}>
          <button
            data-sel={sel === i.id || undefined} style={{ translate: off[i.id] ? `${off[i.id][0]}px ${off[i.id][1]}px` : undefined }}
            onPointerDown={(e) => drag(e, i.id)}
            onClick={() => { if (!moved.current) { if (sel === i.id) go(i); else setSel(i.id); } }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); go(i); } }}
          >
            <img src={i.pic} alt="" width={128} height={128} draggable={false} />
            <span>{i.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Sticky() {
  const [gone, setGone] = useState(false), at = useRef<[number, number]>([0, 0]);
  if (gone) return null;
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const el = e.currentTarget, [ox, oy] = at.current, sx = e.clientX, sy = e.clientY;
    el.dataset.up = "1";
    const go = (m: PointerEvent) => { at.current = [ox + m.clientX - sx, oy + m.clientY - sy]; el.style.translate = `${at.current[0]}px ${at.current[1]}px`; };
    const up = () => { delete el.dataset.up; removeEventListener("pointermove", go); removeEventListener("pointerup", up); };
    addEventListener("pointermove", go); addEventListener("pointerup", up);
  };
  return (
    <aside className="sticky" onPointerDown={drag}>
      <button className="x" aria-label="Throw the note away" onClick={() => setGone(true)}><Glyph n="close" s={11} /></button>
      <p>Everything on here works.</p>
      <p><button className="u" onClick={() => set({ pen: true })}>Draw on it</button> if you like.</p>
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
    const g = c.getContext("2d")!, r = Math.min(devicePixelRatio, 2);
    c.width = innerWidth * r; c.height = innerHeight * r;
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
    const g = e.currentTarget.getContext("2d")!, l: [number, number, number][] = [[e.clientX, e.clientY, 2]];
    lines.current.push(l);
    e.currentTarget.setPointerCapture(e.pointerId);
    const go = (m: PointerEvent) => {
      for (const q of m.getCoalescedEvents?.().length ? m.getCoalescedEvents() : [m]) {
        const [x, y, w] = l[l.length - 1], v = Math.hypot(q.clientX - x, q.clientY - y);
        if (v < 1.5) continue;
        const want = q.pointerType === "pen" ? 1 + q.pressure * 5 : Math.max(1.3, 4.4 - v * 0.11);
        l.push([q.clientX, q.clientY, w + (want - w) * 0.3]);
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
