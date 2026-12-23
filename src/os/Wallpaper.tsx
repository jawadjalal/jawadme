"use client";

// London from Primrose Hill, in ink. The picture is one drawing with the sky cut out of it (art/wallpaper), so the
// clouds and the sun can pass behind the Shard.

import { useEffect, useRef } from "react";
import { edges, height } from "./sun";
import { useOS } from "./store";

const CLOUDS = [
  { n: 3, w: 520, top: 7, t: 420, at: 0.12 },
  { n: 0, w: 400, top: 20, t: 340, at: 0.62 },
  { n: 1, w: 270, top: 4, t: 290, at: 0.86 },
  { n: 2, w: 190, top: 29, t: 380, at: 0.4 },
];

function Sun({ hour, ahead, night }: { hour: number; ahead: number; night: boolean }) {
  const { up, down } = edges(ahead);
  // left to right across the picture while it is up, and the moon takes the same road at night
  const day = down - up, dark = 24 - day;
  const t = night ? ((hour - down + 24) % 24) / dark : (hour - up) / day;
  const lift = night ? Math.sin(t * Math.PI) : Math.max(0, height(hour, ahead)) / 62;
  const style = { left: `${33 + t * 55}%`, top: `${36 - (night ? lift * 25 : Math.sqrt(lift) * 30)}%` };
  return (
    <svg className="sun" style={style} viewBox="-60 -60 120 120" aria-hidden="true">
      {night ? (
        <>
          <circle r="25" fill="var(--ink)" />
          <path d="M-9-9c4-3 9 0 7 5s-9 4-9 0 0-3 2-5M6 6c4-1 7 3 4 6s-8 1-7-3M8-13c3 0 3 4 0 4s-3-4 0-4M-8 11c3 0 3 5 0 5s-4-5 0-5" fill="none" stroke="var(--paper)" strokeWidth="1.3" />
          <path d="M14-21a25 25 0 0 1 0 42M18-17a25 25 0 0 1 1 32" fill="none" stroke="var(--paper)" strokeWidth="1.2" />
        </>
      ) : (
        <>
          <circle r="21" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * 2 * Math.PI, far = i % 2 ? 38 : 49, wob = ((i * 7) % 5) - 2;
            return <path key={i} d={`M${(Math.cos(a) * 28).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)}L${(Math.cos(a) * (far + wob)).toFixed(1)} ${(Math.sin(a) * (far + wob)).toFixed(1)}`} stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />;
          })}
          <path d="M9-15a18 18 0 0 1 4 28M13-10a17 17 0 0 1 2 19M4 17a18 18 0 0 0 8-5" fill="none" stroke="var(--ink)" strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Rain is short lines on a canvas, and nothing at all when it is dry. */
function Rain({ night }: { night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, w = 0, h = 0, last = 0;
    const size = () => { const r = Math.min(devicePixelRatio, 2); w = innerWidth; h = innerHeight; c.width = w * r; c.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); };
    size();
    const drops = Array.from({ length: Math.round((w * h) / 7000) }, () => ({ x: Math.random() * (w + 200), y: Math.random() * h, l: 9 + Math.random() * 17, v: 620 + Math.random() * 420 }));
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      g.clearRect(0, 0, w, h);
      g.strokeStyle = night ? "#fff" : "#121212";
      g.lineWidth = 1;
      g.globalAlpha = 0.55;
      g.beginPath();
      for (const d of drops) {
        d.y += d.v * dt; d.x -= d.v * 0.2 * dt;
        if (d.y > h) { d.y = -d.l; d.x = Math.random() * (w + 200); }
        g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.2, d.y + d.l);
      }
      g.stroke();
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, [night]);
  return <canvas ref={ref} className="rain" aria-hidden="true" />;
}

export function Wallpaper({ hour, ahead, night, rain }: { hour: number; ahead: number; night: boolean; rain: boolean }) {
  const drift = useOS((s) => s.drift);
  return (
    <div className="wall" data-drift={drift || undefined} aria-hidden="true">
      <Sun hour={hour} ahead={ahead} night={night} />
      {CLOUDS.map((c) => (
        <i key={c.n} className={`cloud c${c.n}`} style={{ width: `${(c.w / 14.4).toFixed(1)}vw`, top: `${c.top}%`, animationDuration: `${c.t}s`, animationDelay: `${-c.at * c.t}s` }} />
      ))}
      <div className="scene" />
      {rain ? <Rain night={night} /> : null}
    </div>
  );
}
