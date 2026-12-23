"use client";

// A canvas with the work pinned out on it. Scroll to move, pinch or ⌘-scroll to zoom, drag a frame to rearrange me.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Glyph } from "../art";
import { FILES, fileById } from "../content";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

type Frame = { id: string; name: string; src: string; x: number; y: number; w: number; h: number };
const PICK = ["site-menufit", "midjourney-a", "vercel-c", "lovable-a", "mistral-a", "site-mercy", "tesla", "cisco", "spacex", "ignaru-canvas", "site-parade", "asana", "on", "site-lune", "strava"];

/** Columns of frames with room to breathe, like a board that has been tidied for a client. */
function board(): Frame[] {
  const cols = [0, 0, 0, 0, 0], W = 420, GAP = 90;
  return PICK.flatMap((id) => {
    const f = fileById(id) ?? FILES.find((x) => x.id.startsWith(id));
    if (!f) return [];
    const wide = f.w > f.h * 1.2, span = wide ? 2 : 1;
    let c = 0, best = Infinity;
    for (let i = 0; i <= cols.length - span; i++) { const y = Math.max(...cols.slice(i, i + span)); if (y < best) { best = y; c = i; } }
    const w = wide ? W * 2 + GAP : W, h = Math.round((w * f.h) / f.w), out = { id: f.id, name: f.name, src: f.src, x: c * (W + GAP), y: best, w, h };
    for (let i = c; i < c + span; i++) cols[i] = best + h + GAP + 20;
    return [out];
  });
}

export default function Figma({ phone }: AppProps) {
  const [frames, setFrames] = useState(board), [sel, setSel] = useState<string | null>("site-menufit"), [tool, setTool] = useState<"move" | "hand">(phone ? "hand" : "move"), [pct, setPct] = useState(30);
  const box = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), cam = useRef({ x: 60, y: 70, k: 0.3 }), friend = useRef<HTMLDivElement>(null);
  const paint = useCallback(() => {
    const { x, y, k } = cam.current;
    if (layer.current) { layer.current.style.transform = `translate(${x}px,${y}px) scale(${k})`; layer.current.style.setProperty("--k", String(1 / k)); }
    setPct(Math.round(k * 100));
  }, []);
  const zoomAt = useCallback((k: number, cx: number, cy: number) => {
    const c = cam.current, n = Math.max(0.06, Math.min(3, k));
    c.x = cx - ((cx - c.x) * n) / c.k; c.y = cy - ((cy - c.y) * n) / c.k; c.k = n;
    paint();
  }, [paint]);
  const all = useMemo(() => ({ w: Math.max(...frames.map((f) => f.x + f.w)), h: Math.max(...frames.map((f) => f.y + f.h)) }), [frames]);
  const fit = useCallback(() => {
    const r = box.current!.getBoundingClientRect(), k = Math.min((r.width - 90) / all.w, 0.34);
    cam.current = { k: phone ? 0.3 : k, x: phone ? 20 : (r.width - all.w * k) / 2, y: 52 };
    paint();
    // it is only wanted on opening and on the button
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint, phone]);
  useEffect(() => {
    fit();
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(cam.current.k * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      else { cam.current.x -= e.deltaX; cam.current.y -= e.deltaY; paint(); }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [fit, paint, zoomAt]);

  // someone else is in the file
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const go = () => { const f = frames[Math.floor(Math.random() * frames.length)]; if (friend.current) friend.current.style.transform = `translate(${f.x + f.w * Math.random()}px,${f.y + f.h * Math.random()}px) scale(var(--k))`; };
    go();
    const t = setInterval(go, 3400);
    return () => clearInterval(t);
  }, [frames]);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const down = (e: React.PointerEvent) => {
    if (e.button > 1) return;
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-f]")?.dataset.f, pan = tool === "hand" || e.button === 1 || !id;
    if ((e.target as HTMLElement).closest("button")) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pan) setSel(id);
    else if (tool === "move" && !id) setSel(null);
    const from = frames.find((f) => f.id === id), sx = e.clientX, sy = e.clientY, c0 = { ...cam.current };
    const go = (m: PointerEvent) => {
      if (!fingers.current.has(m.pointerId)) return;
      const F = fingers.current, was = [...F.values()].map((p) => ({ ...p }));
      F.set(m.pointerId, { x: m.clientX, y: m.clientY });
      if (F.size === 2) {
        if (m.pointerId !== e.pointerId) return;
        const now = [...F.values()], r = box.current!.getBoundingClientRect(), d = (p: { x: number; y: number }[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        zoomAt((cam.current.k * d(now)) / (d(was) || 1), (now[0].x + now[1].x) / 2 - r.left, (now[0].y + now[1].y) / 2 - r.top);
      } else if (pan) { cam.current.x = c0.x + m.clientX - sx; cam.current.y = c0.y + m.clientY - sy; paint(); }
      else if (from) setFrames((fs) => fs.map((f) => (f.id === id ? { ...f, x: from.x + (m.clientX - sx) / c0.k, y: from.y + (m.clientY - sy) / c0.k } : f)));
    };
    const up = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; fingers.current.delete(e.pointerId); removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const s = frames.find((f) => f.id === sel), mid = () => { const r = box.current!.getBoundingClientRect(); return [r.width / 2, r.height / 2] as const; };
  return (
    <div className="col figma" data-keys tabIndex={-1} onKeyDown={(e) => { if (e.key === "v") setTool("move"); if (e.key === "h") setTool("hand"); if (e.key === "1" && e.shiftKey) fit(); }}>
      <Bar title="Things I've designed" right={<><Tool n="arrow" label="Move (V)" on={tool === "move"} go={() => setTool("move")} /><Tool n="hand" label="Hand (H)" on={tool === "hand"} go={() => setTool("hand")} /><button className="btn pct" onClick={fit} title="Fit everything">{pct}%</button></>} />
      <div className="cols">
        <ul className="layers" aria-label="Layers">{frames.map((f) => <li key={f.id}><button aria-pressed={f.id === sel} onClick={() => { setSel(f.id); const [cx, cy] = mid(), k = Math.min((cx * 2 - 80) / f.w, (cy * 2 - 90) / f.h, 0.9); cam.current = { k, x: cx - (f.x + f.w / 2) * k, y: cy - (f.y + f.h / 2) * k }; paint(); }}><Glyph n="grid" s={12} />{f.name}</button></li>)}</ul>
        <div className="canvas" ref={box} data-tool={tool} onPointerDown={down}>
          <div className="layer" ref={layer}>
            {frames.map((f) => (
              <div key={f.id} data-f={f.id} data-sel={f.id === sel || undefined} className="frame" style={{ left: f.x, top: f.y, width: f.w, height: f.h }} onDoubleClick={() => open("preview", f.id, f.name)}>
                <span>{f.name}</span><img src={f.src} alt="" draggable={false} loading="lazy" />
              </div>
            ))}
            <div className="friend" ref={friend} aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 2l5 15 2.6-6.2L17 8.3z" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.5" /></svg><b>Pigeon</b></div>
          </div>
          <button className="pin" onClick={() => open("calendar")}><b>J</b><span>What should go in the gap?</span></button>
        </div>
        <dl className="props">{s ? <><div><dt>X</dt><dd>{Math.round(s.x)}</dd></div><div><dt>Y</dt><dd>{Math.round(s.y)}</dd></div><div><dt>W</dt><dd>{s.w}</dd></div><div><dt>H</dt><dd>{s.h}</dd></div><p>{fileById(s.id)?.line}</p><button className="btn" onClick={() => open("preview", s.id, s.name)}>Open</button></> : <p>Click a frame, then drag it somewhere better.</p>}</dl>
      </div>
    </div>
  );
}
