"use client";

// The first screen's wall: every ad in his curation, with his sites, product design, 3D and game art between them, in rows that
// drift in opposite directions. The wall pins while the page scrolls past it and the scroll pushes the rows along.
// Under reduced motion it holds still.

import { useEffect, useRef } from "react";
import type { Tile } from "@/content/jj";

const DRIFT = 22, PUSH = 0.5;

export function Wall({ rows }: { rows: Tile[][] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!;
    const tracks = [...el.querySelectorAll<HTMLElement>(".track")];
    let half = tracks.map((t) => t.scrollWidth / 2);
    let raf = 0, last = performance.now(), drift = 0, seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(el);
    const onResize = () => (half = tracks.map((t) => t.scrollWidth / 2));
    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (seen && !document.hidden) {
        drift += (DRIFT * dt) / 1000;
        const s = drift + scrollY * PUSH;
        tracks.forEach((t, i) => {
          const h = half[i] || 1, m = ((s * (1 + i * 0.18)) % h + h) % h;
          t.style.transform = `translate3d(${i % 2 ? m - h : -m}px,0,0)`;
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section className="wall" ref={root} aria-label="My ads and design work">
      <div className="pin">
        {rows.map((row, i) => (
          <div className="lane" key={i}>
            <div className="track">
              {[...row, ...row].map((t, j) => {
                const copy = j >= row.length;
                return (
                  <a key={j} href={t.href} className="tile" style={{ aspectRatio: `${t.w} / ${t.h}` }} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
                    <img src={t.src} alt={copy ? "" : t.alt} width={t.w} height={t.h} loading={j < 8 ? "eager" : "lazy"} decoding="async" />
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
