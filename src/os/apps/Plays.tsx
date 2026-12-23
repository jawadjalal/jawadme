"use client";

// The things in a post that you can press: each shows one idea by doing it.

import { useEffect, useRef, useState } from "react";
import { sky } from "../Grip";
import { isNight, clock } from "../sun";

type Kind = "pen" | "dock" | "sun" | "race";

export function Plays({ kind, say }: { kind: Kind; say: string }) {
  const P = { pen: Pen, dock: Dock, sun: Sun, race: Race }[kind];
  return <figure className={`play p-${kind}`} aria-label={say}><P /><figcaption className="sr">{say}</figcaption></figure>;
}

const slider = (v: number, min: number, max: number) => ({ "--v": `${((v - min) / (max - min)) * 100}%` }) as React.CSSProperties;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const night = () => document.documentElement.dataset.light === "night";

/** Runs `go` once, the first time the thing is on screen. */
function useSeen(ref: React.RefObject<HTMLElement | null>, go: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { threshold: 0.6 });
    o.observe(el);
    return () => o.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** London, as far as the pen has got. The same small grey picture the loading screen uses. */
function Pen() {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), data = useRef<{ z: Uint8ClampedArray; w: number; h: number } | null>(null), raf = useRef(0);
  const [p, setP] = useState(1), [dark, setDark] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => {
    setDark(night());
    const o = new MutationObserver(() => setDark(night()));
    o.observe(document.documentElement, { attributeFilter: ["data-light"] });
    return () => { o.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);
  useEffect(() => {
    const i = new Image();
    let dead = false;
    i.src = `/os/wall/wide-${dark ? "night" : "day"}-when.avif`;
    i.decode().then(() => {
      if (dead) return;
      const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!;
      c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, z = new Uint8ClampedArray(c.width * c.height);
      for (let k = 0; k < z.length; k++) z[k] = d[k * 4];
      data.current = { z, w: c.width, h: c.height };
      setReady(true);
    }, () => {});
    return () => { dead = true; };
  }, [dark]);
  useEffect(() => {
    const d = data.current, c = cv.current;
    if (!d || !c) return;
    if (c.width !== d.w) { c.width = d.w; c.height = d.h; }
    const g = c.getContext("2d")!, out = g.createImageData(d.w, d.h), px = new Uint32Array(out.data.buffer), paper = dark ? 0x121212 : 0xffffff, t = 14 + 250 * p;
    const ink = new Uint32Array(256);
    for (let v = 0; v < 256; v++) ink[v] = (Math.max(0, Math.min(255, (v - t) * 24 + 128)) << 24) | paper;
    for (let k = 0; k < px.length; k++) px[k] = p >= 1 ? 0 : ink[d.z[k]];
    g.putImageData(out, 0, 0);
  }, [p, dark, ready]);
  const play = () => {
    cancelAnimationFrame(raf.current);
    if (still()) return setP(1);
    let from = 0;
    const tick = (now: number) => {
      from = from || now;
      const k = Math.min(1, (now - from) / 3400);
      setP(k);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useSeen(box, play);
  return (
    <div ref={box}>
      <div className="view">
        <img src={`/os/wall/wide-${dark ? "night" : "day"}-1440.avif`} alt="" loading="lazy" draggable={false} />
        <canvas ref={cv} aria-hidden="true" />
      </div>
      <div className="ctl">
        <input type="range" className="range" min={0} max={1} step={0.004} value={p} style={slider(p, 0, 1)} aria-label="How much of London has been drawn" onChange={(e) => { cancelAnimationFrame(raf.current); setP(+e.target.value); }} />
        <button className="btn" onClick={play}>Draw it again</button>
      </div>
    </div>
  );
}

const DOCKED = ["finder", "notes", "blog", "photos", "compass", "messages", "calendar"];
/** The same curve the real dock uses, on a smaller one. */
function Dock() {
  const box = useRef<HTMLDivElement>(null), [x, setX] = useState<number | null>(null), [w, setW] = useState(440), raf = useRef(0), touched = useRef(false);
  useEffect(() => {
    const el = box.current!, fit = () => setW(el.clientWidth);
    fit();
    const o = new ResizeObserver(fit);
    o.observe(el);
    return () => { o.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);
  useSeen(box, () => {
    if (still()) return;
    const W = box.current!.clientWidth;
    let from = 0;
    const tick = (now: number) => {
      from = from || now;
      const k = (now - from) / 2600;
      if (touched.current) return;
      if (k >= 1) return setX(null);
      setX(W * (0.12 + 0.76 * (0.5 - 0.5 * Math.cos(k * 2 * Math.PI))));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  });
  const size = Math.max(30, Math.min(48, w / 11)), big = size * 1.9, reach = size * 2.6, total = DOCKED.length * size, left = (w - total) / 2;
  const s = DOCKED.map((_, i) => { if (x === null) return size; const d = Math.abs(x - (left + i * size + size / 2)); return d > reach ? size : size + (big - size) * Math.cos((d / reach) * (Math.PI / 2)) ** 2; });
  const grown = s.reduce((a, b) => a + b, 0);
  let at = (w - grown) / 2;
  const curve = Array.from({ length: 81 }, (_, i) => { const u = (i / 80) * w, d = x === null ? 1e9 : Math.abs(u - x), h = d > reach ? size : size + (big - size) * Math.cos((d / reach) * (Math.PI / 2)) ** 2; return `${u.toFixed(1)},${(big + 12 - h).toFixed(1)}`; });
  return (
    <div ref={box} className="stage-dock" onPointerMove={(e) => { touched.current = true; const r = e.currentTarget.getBoundingClientRect(); setX(((e.clientX - r.x) / r.width) * w); }} onPointerLeave={() => setX(null)}>
      <svg width="100%" height={big + 14} viewBox={`0 0 ${w} ${big + 14}`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={curve.join(" ")} fill="none" stroke="var(--ink)" strokeWidth="1.3" strokeDasharray="5 4" />
      </svg>
      <div className="row-dock" style={{ height: size + 6 }}>
        {DOCKED.map((a, i) => { const l = at; at += s[i]; return <img key={a} src={`/os/icons/${a}.webp`} alt="" draggable={false} style={{ width: s[i], height: s[i], left: l }} />; })}
      </div>
    </div>
  );
}

/** Drag the hour and watch London. */
function Sun() {
  const box = useRef<HTMLDivElement>(null), [h, setH] = useState(10), raf = useRef(0), touched = useRef(false);
  const dark = isNight(h, 0), p = sky(h, 0, dark);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useSeen(box, () => {
    if (still()) return;
    let from = 0;
    const tick = (now: number) => {
      from = from || now;
      const k = Math.min(1, (now - from) / 4200);
      if (touched.current) return;
      setH(Math.round((10 + 11 * k) * 4) / 4);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  });
  return (
    <div ref={box}>
      <div className="view sunny" data-night={dark || undefined}>
        <img src="/os/wall/wide-day-1440.avif" alt="" loading="lazy" draggable={false} />
        <img className="dusk" src="/os/wall/wide-night-1440.avif" alt="" loading="lazy" draggable={false} />
        <i className="orb" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} />
      </div>
      <div className="ctl">
        <input type="range" className="range" min={0} max={23.75} step={0.25} value={h} style={slider(h, 0, 23.75)} aria-label="Hour in London" aria-valuetext={clock(h)} onChange={(e) => { touched.current = true; setH(+e.target.value); }} />
        <b>{clock(h)}</b>
      </div>
    </div>
  );
}

/** The two loads, at the speed they really happen. */
function Race() {
  const box = useRef<HTMLDivElement>(null), [run, setRun] = useState(0);
  useSeen(box, () => setRun(1));
  return (
    <div ref={box} className="race-in" data-run={run ? "" : undefined}>
      {[["Before", 7.4], ["Now", 0.96]].map(([name, s]) => (
        <p key={name as string}><span>{name}</span><i key={run} style={{ "--s": `${s}s` } as React.CSSProperties} /><b>{s} s</b></p>
      ))}
      <button className="btn" onClick={() => setRun((n) => n + 1)}>Run it again</button>
    </div>
  );
}
