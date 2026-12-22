"use client";

// The work on a curve. A row of cards you drag or scroll sideways; each card is turned and dropped along a circle round
// the middle of the screen, so the row bends like the inside of a wheel. The pictures are the only colour on the page.

import { useCallback, useEffect, useRef } from "react";
import type { Tile } from "@/content/jj";

const R = 1500; // radius of the curve in px: bigger is flatter

export function Arc({ tiles }: { tiles: Tile[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);

  const bend = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
    for (const c of cards.current) {
      if (!c) continue;
      const b = c.getBoundingClientRect();
      const d = b.left + b.width / 2 - mid;
      const a = Math.max(-0.5, Math.min(0.5, d / R));
      const y = R * (1 - Math.cos(a));
      c.style.setProperty("--y", y.toFixed(1) + "px");
      c.style.setProperty("--r", a.toFixed(4) + "rad");
    }
  }, []);

  useEffect(() => {
    const el = rail.current!;
    const half = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollLeft = half;
    let raf = 0;
    const tick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(bend);
    };
    bend();
    el.addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
    // Mouse drag: a pointer that moves more than 4px becomes a drag, and the click that ends it is swallowed.
    let down = false, moved = false, sx = 0, sl = 0;
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft;
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; el.classList.add("drag"); }
      if (moved) el.scrollLeft = sl - dx;
    };
    const pu = () => { down = false; el.classList.remove("drag"); };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener("pointerdown", pd);
    addEventListener("pointermove", pm);
    addEventListener("pointerup", pu);
    el.addEventListener("click", click, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", tick);
      removeEventListener("resize", tick);
      el.removeEventListener("pointerdown", pd);
      removeEventListener("pointermove", pm);
      removeEventListener("pointerup", pu);
      el.removeEventListener("click", click, true);
    };
  }, [bend]);

  const go = (dir: number) => {
    const el = rail.current!;
    const w = (el.querySelector(".card") as HTMLElement | null)?.offsetWidth ?? 300;
    el.scrollBy({ left: dir * (w + 20) * 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="arc" aria-label="My work">
      <div className="rail" ref={rail} tabIndex={0}>
        <div className="strip">
          {tiles.map((t, i) => (
            <a key={t.key} href={t.href} className="card" ref={(n) => { cards.current[i] = n; }} draggable={false}>
              <img src={t.src} alt={t.alt} width={t.w} height={t.h} loading={i < 5 ? "eager" : "lazy"} decoding="async" draggable={false} />
            </a>
          ))}
        </div>
      </div>
      <div className="steps">
        <button type="button" onClick={() => go(-1)} aria-label="Earlier work">←</button>
        <button type="button" onClick={() => go(1)} aria-label="Later work">→</button>
      </div>
    </section>
  );
}
