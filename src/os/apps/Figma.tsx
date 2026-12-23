"use client";

// Figma, which I don't use any more. Three agents have the file open instead: they draw a frame, the work goes in it, and
// they move on to the next. Scroll to move, pinch or ⌘-scroll to zoom, drag a frame if you think it belongs elsewhere.

import { useCallback, useEffect, useRef, useState } from "react";
import { fileById } from "../content";
import { at, open, rect } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

type Frame = { id: string; name: string; src: string; x: number; y: number; w: number; h: number };
type Mate = { id: "claude" | "ignaru" | "capy"; name: string; ink: string; rows: string[]; say: string };

/** Who is in the file, the colour of their pointer, what they lay out and what they say when it is done. */
const MATES: Mate[] = [
  { id: "claude", name: "Claude", ink: "#C4623F", rows: ["outpace-board", "boat-hire", "brick-works", "wonder-ships", "spreadjam-c4"], say: "One pixel left." },
  { id: "ignaru", name: "Ignaru", ink: "#7A5AE0", rows: ["jam-books", "fishaudio-board", "ignaru-wall", "posthog-n13-ad1", "brick-camera"], say: "Put it back." },
  { id: "capy", name: "Capy", ink: "#2F55E6", rows: ["capyhack-blue-one-eighty", "capyhack-homescreen-empty-slot", "mastra-lightning", "logo-bevel-stack", "rainbrand-press"], say: "Merged." },
];
const LOGO = {
  claude: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  capy: "M4.18 11.37Q4.05 11.35 3.89 11.43Q3.72 11.50 3.63 11.61Q3.53 11.72 3.50 12.00Q3.47 12.28 3.70 12.61Q3.94 12.95 4.69 13.63Q5.45 14.30 5.11 15.85Q4.78 17.40 4.78 17.64Q4.78 17.88 4.85 18.03Q4.93 18.18 5.14 18.31Q5.36 18.44 5.50 18.44Q5.64 18.44 5.78 18.36Q5.92 18.29 6.05 18.09Q6.18 17.90 6.21 17.62Q6.24 17.34 6.54 16.06Q6.84 14.78 6.94 14.71Q7.04 14.65 7.65 14.62Q8.27 14.58 8.95 14.46Q9.64 14.35 9.87 14.16Q10.10 13.98 10.14 13.74Q10.18 13.51 10.14 13.39Q10.10 13.27 9.99 13.15Q9.88 13.03 9.70 12.97Q9.51 12.90 8.64 13.04Q7.77 13.18 7.10 13.17Q6.44 13.16 6.01 12.85Q5.57 12.54 5.10 12.03Q4.63 11.53 4.47 11.45Q4.30 11.38 4.18 11.37ZM17.10 9.89Q17.09 9.65 16.97 9.49Q16.85 9.33 16.53 9.22Q16.21 9.12 15.77 9.09Q15.33 9.07 14.85 9.13Q14.38 9.18 14.08 9.28Q13.78 9.37 13.25 9.69Q12.72 10.00 12.48 10.26Q12.25 10.51 12.19 10.64Q12.14 10.77 12.14 10.91Q12.14 11.05 12.29 11.28Q12.44 11.50 12.67 11.57Q12.89 11.63 13.05 11.58Q13.22 11.53 13.63 11.20Q14.03 10.88 14.40 10.74Q14.77 10.60 15.03 10.57Q15.30 10.54 15.97 10.57Q16.64 10.60 16.74 10.56Q16.83 10.51 16.97 10.32Q17.11 10.13 17.10 9.89ZM22.44 3.87Q22.11 3.61 21.66 3.34Q21.22 3.07 20.83 2.98Q20.43 2.90 19.86 2.98Q19.29 3.07 18.86 3.27Q18.43 3.48 18.27 3.48Q18.12 3.48 17.60 3.35Q17.07 3.22 16.93 3.11Q16.79 3.00 16.29 2.31Q15.80 1.63 15.43 1.30Q15.07 0.98 14.74 0.77Q14.42 0.57 14.11 0.45Q13.80 0.33 13.33 0.32Q12.87 0.31 12.53 0.42Q12.18 0.53 11.76 0.81Q11.34 1.09 10.89 1.58Q10.44 2.08 10.01 2.70Q9.58 3.33 8.14 3.97Q6.69 4.62 6.18 4.92Q5.66 5.22 4.85 5.80Q4.05 6.38 3.76 6.63Q3.47 6.88 2.93 7.44Q2.39 8.00 1.87 8.72Q1.36 9.44 0.93 10.34Q0.50 11.25 0.28 12.13Q0.06 13.01 0.03 13.32Q0.00 13.64 0.01 14.42Q0.02 15.21 0.15 15.90Q0.28 16.58 0.47 17.10Q0.67 17.62 0.89 18.05Q1.12 18.48 1.57 19.09Q2.02 19.71 2.77 20.47Q3.51 21.23 3.82 21.48Q4.13 21.73 4.71 22.10Q5.30 22.46 5.84 22.72Q6.39 22.98 7.00 23.18Q7.60 23.39 8.57 23.55Q9.54 23.71 10.78 23.66Q12.03 23.60 12.58 23.52Q13.13 23.43 14.00 23.19Q14.87 22.96 15.56 22.68Q16.25 22.40 16.90 22.05Q17.54 21.71 18.23 21.27Q18.92 20.83 19.50 20.37Q20.08 19.92 20.94 19.04Q21.80 18.16 22.28 17.48Q22.75 16.80 22.97 16.39Q23.18 15.98 23.39 15.44Q23.59 14.91 23.76 14.07Q23.94 13.23 23.97 12.73Q24.00 12.24 23.95 11.61Q23.89 10.99 23.84 10.67Q23.78 10.34 23.61 9.76Q23.44 9.18 23.66 8.45Q23.87 7.72 23.91 7.38Q23.96 7.05 23.94 6.51Q23.91 5.97 23.86 5.74Q23.81 5.50 23.61 5.17Q23.42 4.83 23.10 4.49Q22.77 4.14 22.44 3.87ZM20.77 4.39Q20.99 4.51 21.14 4.69Q21.29 4.88 21.35 5.16Q21.42 5.43 21.41 5.75Q21.40 6.06 21.34 6.32Q21.29 6.58 21.18 6.87Q21.07 7.16 20.88 7.50Q20.69 7.85 20.69 7.95Q20.69 8.06 20.88 8.52Q21.07 8.99 21.20 9.63Q21.33 10.28 21.33 11.14Q21.33 12.00 21.21 12.60Q21.09 13.21 20.84 13.85Q20.58 14.50 20.16 15.17Q19.74 15.85 19.20 16.47Q18.66 17.08 17.95 17.69Q17.24 18.31 16.30 18.94Q15.37 19.58 14.25 20.13Q13.13 20.67 12.50 20.89Q11.86 21.10 11.39 21.21Q10.91 21.32 10.06 21.41Q9.21 21.49 8.38 21.43Q7.56 21.36 7.00 21.22Q6.44 21.08 6.12 20.97Q5.81 20.85 5.25 20.55Q4.69 20.24 4.36 20.01Q4.03 19.77 3.38 19.11Q2.73 18.46 2.36 17.88Q1.98 17.30 1.73 16.64Q1.49 15.98 1.41 15.57Q1.33 15.16 1.30 14.62Q1.27 14.07 1.39 13.25Q1.51 12.43 1.72 11.81Q1.94 11.18 2.15 10.75Q2.37 10.32 2.60 9.96Q2.84 9.59 3.29 9.04Q3.75 8.49 4.51 7.81Q5.27 7.14 6.08 6.60Q6.89 6.06 7.31 5.83Q7.73 5.61 9.13 5.00Q10.53 4.40 11.19 3.44Q11.86 2.49 12.16 2.21Q12.46 1.93 12.73 1.80Q13.00 1.67 13.26 1.69Q13.52 1.71 13.82 1.97Q14.12 2.23 14.27 2.45Q14.42 2.68 14.64 3.12Q14.85 3.56 14.97 3.92Q15.09 4.27 15.16 4.36Q15.24 4.44 16.10 4.49Q16.96 4.53 17.40 4.65Q17.84 4.77 18.11 4.90Q18.38 5.03 18.53 4.98Q18.68 4.94 19.02 4.72Q19.35 4.51 19.65 4.40Q19.95 4.29 20.25 4.28Q20.56 4.27 20.77 4.39Z",
};
const Logo = ({ id, s }: { id: Mate["id"]; s: number }) => id === "ignaru" ? <img src="/os/flower.webp" alt="" width={s} height={s} /> : <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={LOGO[id]} /></svg>;

const W = 420, GAP = 70;
/** Columns of frames under the title. Wide ones take two. */
const board = (COLS: number, TOP: number) => {
  const cols = Array<number>(COLS).fill(TOP);
  const frames: Frame[] = Array.from({ length: 5 }, (_, r) => MATES.map((m) => m.rows[r])).flat().flatMap((id) => {
    const f = fileById(id);
    if (!f) return [];
    const span = f.w > f.h * 1.2 ? 2 : 1;
    let c = 0, best = Infinity;
    for (let i = 0; i <= COLS - span; i++) { const y = Math.max(...cols.slice(i, i + span)); if (y < best) { best = y; c = i; } }
    const w = span * W + (span - 1) * GAP, h = Math.round((w * f.h) / f.w);
    for (let i = c; i < c + span; i++) cols[i] = best + h + GAP + (COLS > 3 ? 24 : 0);
    return [{ id, name: f.name, src: f.src, x: c * (W + GAP), y: best, w, h }];
  });
  return { frames, w: COLS * W + (COLS - 1) * GAP, h: Math.max(...frames.map((f) => f.y + f.h)) };
};
const DESK = board(5, 480), HAND = board(3, 330);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

export default function Figma({ phone }: AppProps) {
  const ALL = phone ? HAND : DESK;
  const [frames, setFrames] = useState(ALL.frames), [done, setDone] = useState<ReadonlySet<string>>(new Set()), [sel, setSel] = useState<string | null>(null), [pct, setPct] = useState(30), [after, setAfter] = useState<Mate["id"] | null>(null), [said, setSaid] = useState<Mate["id"] | null>(null);
  const box = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), cam = useRef({ x: 60, y: 70, k: 0.3 });
  const hands = useRef<Record<string, HTMLDivElement | null>>({}), marks = useRef<Record<string, HTMLElement | null>>({}), chase = useRef<Mate["id"] | null>(null), where = useRef(frames);
  useEffect(() => { where.current = frames; }, [frames]);
  useEffect(() => { chase.current = after; }, [after]);

  const paint = useCallback(() => {
    const { x, y, k } = cam.current;
    if (layer.current) { layer.current.style.transform = `translate(${x}px,${y}px) scale(${k})`; layer.current.style.setProperty("--k", String(1 / k)); }
    setPct(Math.round(k * 100));
  }, []);
  const zoomAt = useCallback((k: number, cx: number, cy: number) => {
    const c = cam.current, n = Math.max(0.05, Math.min(3, k));
    c.x = cx - ((cx - c.x) * n) / c.k; c.y = cy - ((cy - c.y) * n) / c.k; c.k = n;
    paint();
  }, [paint]);
  const fit = useCallback(() => {
    const el = box.current!, w = el.clientWidth, k = (w - (phone ? 32 : 84)) / ALL.w;
    setAfter(null);
    cam.current = { k, x: (w - ALL.w * k) / 2, y: phone ? 26 : 38 };
    paint();
  }, [paint, phone, ALL]);

  useEffect(() => {
    fit();
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      setAfter(null);
      const r = rect(el), p = at(e);
      if (e.ctrlKey || e.metaKey) zoomAt(cam.current.k * Math.exp(-e.deltaY * 0.01), p.x - r.x, p.y - r.y);
      else { cam.current.x -= e.deltaX; cam.current.y -= e.deltaY; paint(); }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    // a window that changes size shows the whole file again
    let w = el.clientWidth;
    const see = new ResizeObserver(() => { if (el.clientWidth && Math.abs(el.clientWidth - w) > 1) { w = el.clientWidth; fit(); } });
    see.observe(el);
    return () => { el.removeEventListener("wheel", wheel); see.disconnect(); };
  }, [fit, paint, zoomAt]);

  // the three of them at work
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setDone(new Set(ALL.frames.map((f) => f.id))); return; }
    type Job = { t: number; ms: number; from: [number, number]; to: [number, number]; frame?: Frame; draw?: boolean; push?: { id: string; x: number; by: number } };
    const all = MATES.map((m, i) => ({ m, x: ALL.w * (0.2 + i * 0.3), y: ALL.h * 0.62, row: 0, wait: 350 + i * 330, job: null as Job | null }));
    let raf = 0, last = 0, turn = 0, rest = 900, quiet = 0;
    const put = (a: (typeof all)[number]) => { const el = hands.current[a.m.id]; if (el) el.style.transform = `translate(${a.x}px,${a.y}px) scale(var(--k))`; };
    const next = (a: (typeof all)[number]) => {
      const f = where.current.find((q) => q.id === a.m.rows[a.row]);
      if (f) a.job = { t: 0, ms: Math.min(640, 260 + Math.hypot(f.x - a.x, f.y - a.y) * 0.24), from: [a.x, a.y], to: [f.x, f.y], frame: f };
      else a.row++;
    };
    // nothing left to lay out, so Claude moves something, Ignaru moves it back and Capy merges it
    const fiddle = () => {
      const f = where.current[Math.floor(turn / 3) % 4], who = turn % 3, a = all[who], x = f.x + f.w * (0.5 + who * 0.12), y = f.y + f.h * (0.4 + who * 0.16);
      a.job = { t: 0, ms: 800, from: [a.x, a.y], to: [x, y], push: { id: f.id, x: f.x, by: [-26, 26, 0][who] } };
      turn++;
    };
    const tick = (now: number) => {
      const dt = Math.min(50, now - (last || now));
      last = now;
      const awake = box.current && !box.current.closest("[inert]");
      if (awake && !box.current!.closest(".win:not([data-front])") && all.every((a) => !a.job && a.row >= a.m.rows.length) && (rest -= dt) < 0) { rest = turn % 3 === 2 ? 5200 : 700; fiddle(); }
      if (awake) for (const a of all) {
        if (a.wait > 0) { a.wait -= dt; continue; }
        if (!a.job && a.row < a.m.rows.length) next(a);
        const j = a.job, mark = marks.current[a.m.id];
        if (!j) continue;
        j.t = Math.min(1, j.t + dt / j.ms);
        const e = ease(j.t), bow = j.draw ? 0 : Math.sin(j.t * Math.PI) * Math.min(90, Math.hypot(j.to[0] - j.from[0], j.to[1] - j.from[1]) * 0.09);
        a.x = j.from[0] + (j.to[0] - j.from[0]) * e; a.y = j.from[1] + (j.to[1] - j.from[1]) * e - bow;
        if (j.draw && j.frame && mark) Object.assign(mark.style, { opacity: "1", transform: `translate(${j.frame.x}px,${j.frame.y}px)`, width: `${a.x - j.frame.x}px`, height: `${a.y - j.frame.y}px` });
        put(a);
        if (j.t < 1) continue;
        if (j.frame && !j.draw) a.job = { t: 0, ms: 480, from: j.to, to: [j.frame.x + j.frame.w, j.frame.y + j.frame.h], frame: j.frame, draw: true };
        else if (j.frame) { const id = j.frame.id; setDone((d) => new Set(d).add(id)); if (mark) mark.style.opacity = "0"; a.row++; a.job = null; a.wait = 160; }
        else {
          const p = j.push!;
          a.job = null;
          setSaid(a.m.id); clearTimeout(quiet); quiet = window.setTimeout(() => setSaid(null), 2200);
          // unless you moved it in the meantime
          if (p.by) { setFrames((fs) => fs.map((f) => (f.id === p.id && f.x === p.x ? { ...f, x: f.x + p.by } : f))); a.x += p.by; put(a); }
        }
      }
      const who = all.find((a) => a.m.id === chase.current);
      if (who && box.current) {
        const c = cam.current, w = box.current.clientWidth, h = box.current.clientHeight, s = 1 - Math.exp(-dt / 240), k = c.k + (Math.min(0.62, w / 900) - c.k) * s;
        c.x += (w / 2 - who.x * k - c.x) * s; c.y += (h / 2 - who.y * k - c.y) * s; c.k = k;
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    all.forEach(put);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(quiet); };
  }, [paint, ALL]);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const down = (e: React.PointerEvent) => {
    if (e.button > 1 || (e.target as HTMLElement).closest("button")) return;
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-f]")?.dataset.f, pan = phone || e.button === 1 || !id;
    fingers.current.set(e.pointerId, at(e));
    setSel(id ?? null); setAfter(null);
    const from = frames.find((f) => f.id === id), { x: sx, y: sy } = at(e), c0 = { ...cam.current };
    const go = (m: PointerEvent) => {
      if (!fingers.current.has(m.pointerId)) return;
      const F = fingers.current, was = [...F.values()].map((p) => ({ ...p }));
      const q = at(m);
      F.set(m.pointerId, q);
      if (F.size === 2) {
        if (m.pointerId !== e.pointerId) return;
        const now = [...F.values()], r = rect(box.current!), d = (p: { x: number; y: number }[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        zoomAt((cam.current.k * d(now)) / (d(was) || 1), (now[0].x + now[1].x) / 2 - r.x, (now[0].y + now[1].y) / 2 - r.y);
      } else if (pan) { cam.current.x = c0.x + q.x - sx; cam.current.y = c0.y + q.y - sy; paint(); }
      else if (from) setFrames((fs) => fs.map((f) => (f.id === id ? { ...f, x: from.x + (q.x - sx) / c0.k, y: from.y + (q.y - sy) / c0.k } : f)));
    };
    const up = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; fingers.current.delete(e.pointerId); removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const s = frames.find((f) => f.id === sel), mate = MATES.find((m) => m.id === after);
  return (
    <div className="col figma" data-keys tabIndex={-1} onKeyDown={(e) => { if (e.key === "1" && e.shiftKey) fit(); if (e.key === "Enter" && s) open("preview", s.id, s.name); }}>
      <Bar title="Figma" right={<>
        <span className="mates" role="group" aria-label="In this file">{MATES.map((m) => <button key={m.id} aria-pressed={after === m.id} aria-label={`Follow ${m.name}`} title={`Follow ${m.name}`} style={{ "--m": m.ink } as React.CSSProperties} onClick={() => setAfter(after === m.id ? null : m.id)}><Logo id={m.id} s={m.id === "ignaru" ? 26 : 16} /></button>)}</span>
        <button className="btn pct" onClick={fit} title="Fit everything">{pct}%</button>
      </>} />
      <div className="canvas" ref={box} onPointerDown={down} style={mate ? ({ "--m": mate.ink } as React.CSSProperties) : undefined} data-after={mate ? "" : undefined}>
        <div className="layer" ref={layer}>
          <h2 className="shout" style={{ width: ALL.w }}>I don’t use this any more.<br />I’m agent native.</h2>
          {frames.map((f) => (
            <div key={f.id} data-f={f.id} data-sel={f.id === sel || undefined} data-done={done.has(f.id) || undefined} className="frame" style={{ left: f.x, top: f.y, width: f.w, height: f.h }} onDoubleClick={() => open("preview", f.id, f.name)}>
              <span>{f.name}</span>{done.has(f.id) ? <img src={f.src} alt={f.name} draggable={false} /> : null}
            </div>
          ))}
          {MATES.map((m) => <i key={m.id} className="mark" ref={(n) => void (marks.current[m.id] = n)} style={{ "--m": m.ink } as React.CSSProperties} />)}
          {MATES.map((m) => (
            <div key={m.id} className="mate" ref={(n) => void (hands.current[m.id] = n)} style={{ "--m": m.ink } as React.CSSProperties} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 20 20"><path d="M2 1.500l5.200 15.600 2.700-6.600L16.500 8z" fill="var(--m)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
              <b><Logo id={m.id} s={14} />{said === m.id ? m.say : m.name}</b>
            </div>
          ))}
        </div>
        {s ? <div className="picked"><p><b>{s.name}</b>{fileById(s.id)?.line}</p><button className="btn" onClick={() => open("preview", s.id, s.name)}>Open</button></div> : null}
      </div>
    </div>
  );
}
