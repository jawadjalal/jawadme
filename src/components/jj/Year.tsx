"use client";

// His year on GitHub, as hair. He starts bald; every day with a contribution grows a curl, and a bigger day grows a
// bigger one. Plays once when it comes into view, then the slider is yours.

import { useEffect, useMemo, useRef, useState } from "react";
import type { Contributions } from "@/lib/contributions";

/** Where hair grows, on the drawing's 900px sheet. */
const SCALP: [number, number][] = [[92, 330], [98, 250], [146, 172], [222, 116], [310, 74], [400, 56], [480, 62], [560, 60], [655, 88], [735, 158], [790, 238], [808, 318], [784, 400], [748, 462], [716, 486], [706, 430], [645, 396], [575, 372], [520, 268], [476, 356], [380, 362], [272, 350], [214, 392], [168, 424], [122, 408]];
const DAY = 86_400_000;

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inside = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = SCALP.length - 1; i < SCALP.length; j = i++) {
    const [ax, ay] = SCALP[i], [bx, by] = SCALP[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
  }
  return c;
};

type Curl = { day: number; x: number; y: number; r: number; lines: Path2D; shade: Path2D; disc: Path2D };

function grow(counts: number[]): Curl[] {
  const rnd = random(11), out: Curl[] = [];
  counts.forEach((n, day) => {
    if (!n) return;
    const r = 15 + 8.4 * Math.log2(1 + n) ** 0.92;
    // of a few spots, the one with most room
    let best = [0, 0], room = -1e9;
    for (let i = 0; i < 26; i++) {
      let x = 0, y = 0;
      do {
        x = 80 + rnd() * 740;
        y = 50 + rnd() * 450;
      } while (!inside(x, y) || (out.length < 45 && !(((x - 440) / 235) ** 2 + ((y - 300) / 185) ** 2 < 1))); // the first ones land on the head itself
      const near = Math.min(400, ...out.map((c) => Math.hypot(c.x - x, c.y - y) - c.r * 0.7));
      if (near > room) [best, room] = [[x, y], near];
    }
    const lines = new Path2D(), shade = new Path2D(), disc = new Path2D();
    const a0 = rnd() * 7, way = rnd() < 0.5 ? -1 : 1, squash = 0.82 + rnd() * 0.18;
    disc.ellipse(0, 0, r * 0.97, r * squash * 0.97, 0, 0, 7);
    const passes = r > 30 ? 5 : 3;
    for (let k = 0; k < passes; k++) {
      const turns = 1.25 + rnd() * 0.9, j = (rnd() - 0.5) * r * 0.16, i2 = (rnd() - 0.5) * r * 0.16, r0 = r * (1 - k * 0.055);
      for (let t = 0; t <= 1.0001; t += 0.03) {
        const a = a0 + k * 0.5 + way * t * turns * 6.283, q = r0 * (1 - 0.74 * t);
        const x = j + Math.cos(a) * q, y = i2 + Math.sin(a) * q * squash;
        if (t) lines.lineTo(x, y);
        else lines.moveTo(x, y);
      }
    }
    // the dark side: a crescent of short arcs, down and to the left, away from the lamp
    const n2 = Math.round(r / 2.6);
    for (let k = 0; k < n2; k++) {
      const q = r * (0.5 + (0.46 * k) / n2), s = 1.5 + rnd() * 0.5, e = 3.3 + rnd() * 0.7;
      shade.moveTo(Math.cos(s) * q, Math.sin(s) * q * squash);
      shade.ellipse(0, 0, q, q * squash, 0, s, e);
    }
    out.push({ day, x: best[0], y: best[1], r, lines, shade, disc });
  });
  return out;
}

const fmt = (start: string, i: number) => new Date(Date.parse(start) + i * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

export function Year({ data }: { data: Contributions }) {
  const { counts, start, total } = data, end = counts.length - 1;
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const at = useRef(end);
  const kick = useRef(() => {});
  const mine = useRef(false); // the reader has the slider
  const [day, setDay] = useState(end);
  const most = useMemo(() => Math.max(...counts), [counts]);

  useEffect(() => {
    const el = box.current!, c = cv.current!, g = c.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const curls = grow(counts), size = curls.map(() => 1), speed = curls.map(() => 0);
    let raf = 0, last = 0, auto = -1;
    const draw = () => {
      const s = c.width / 960;
      g.setTransform(s, 0, 0, s, 30 * s, 40 * s);
      g.clearRect(-60, -60, 1100, 1100);
      g.lineCap = "round";
      curls.forEach((k, i) => {
        if (size[i] < 0.02) return;
        g.save();
        g.translate(k.x, k.y);
        g.scale(size[i], size[i]);
        g.fillStyle = "#fff";
        g.fill(k.disc);
        g.strokeStyle = "#121212";
        g.lineWidth = 1.5;
        g.stroke(k.shade);
        g.lineWidth = 1.7;
        g.stroke(k.lines);
        g.restore();
      });
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // a frame can be stamped before it was asked for
      last = now;
      if (auto >= 0 && !mine.current) {
        auto = Math.min(1, auto + dt / 6);
        at.current = Math.round(auto * end);
        setDay(at.current);
        if (auto === 1) auto = -1;
      }
      let busy = auto >= 0;
      curls.forEach((k, i) => {
        const to = k.day <= at.current ? 1 : 0;
        if (calm) return void (size[i] = to);
        speed[i] += ((to - size[i]) * 260 - speed[i] * 17) * dt;
        size[i] = Math.max(0, size[i] + speed[i] * dt);
        if (Math.abs(to - size[i]) > 0.004 || Math.abs(speed[i]) > 0.02) busy = true;
      });
      draw();
      if (busy) raf = requestAnimationFrame(frame);
    };
    kick.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => {
      c.width = c.height = Math.round(c.clientWidth * Math.min(2, devicePixelRatio));
      draw();
    });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (calm || mine.current) return;
      auto = 0;
      at.current = 0;
      size.fill(0);
      kick.current();
    }, { threshold: 0.55 });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [counts, end]);

  const n = counts[day], bald = !counts.slice(0, day + 1).some(Boolean);
  const note = bald ? "bald" : n === most ? "good hair day" : n === 0 ? "nothing" : null;
  return (
    <section className="year" aria-labelledby="year">
      <div className="yhead" ref={box}>
        <img src="/me/bald.webp" alt="" width={1200} height={1200} loading="lazy" />
        <canvas ref={cv} role="img" aria-label={`Jawad's head with one curl for each of his ${counts.filter(Boolean).length} days with GitHub contributions this year`} />
      </div>
      <div className="ytext">
        <h2 id="year">My year, in hair</h2>
        <p>Every day I put something on GitHub, I grow a curl. Big day, big curl. {total.toLocaleString("en-GB")} things in the last year.</p>
        <div className="ynow">
          <span>{fmt(start, day)}</span>
          <span className="yn">{n}</span>
          <span className="hand">{note}</span>
        </div>
        <input
          type="range"
          min={0}
          max={end}
          value={day}
          aria-label="Day of the year"
          aria-valuetext={`${fmt(start, day)}, ${n} contributions`}
          style={{ "--at": day / end } as React.CSSProperties}
          onChange={(e) => {
            mine.current = true;
            at.current = +e.target.value;
            setDay(at.current);
            kick.current();
          }}
        />
      </div>
    </section>
  );
}
