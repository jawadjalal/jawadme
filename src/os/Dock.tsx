"use client";

// The dock. Each icon grows by its distance from the pointer, the row never leaves the middle of the screen, and whatever
// is under the pointer is the one that has grown.

import { useCallback, useEffect, useRef } from "react";
import { Go } from "./Go";
import { linkFor } from "./pages";
import { APPS, DOCK, icon, type AppId } from "./registry";
import { at, dockSize, focus, get, minimise, open, useOS, view } from "./store";

const GAP = 1, RULE = 15, PAD = 9, REACH = 150;
type Item = AppId | "|";
const ITEMS: Item[] = [...DOCK, "|", "trash"];

export function press(app: AppId) {
  const s = get(), mine = s.wins.filter((w) => w.app === app && !w.closing);
  if (!mine.length) return open(app);
  const up = mine.filter((w) => !w.min);
  if (up.length === 1 && s.front === up[0].id) return minimise(up[0].id);
  mine.forEach((w) => focus(w.id));
}

/** The icon size asked for, or the largest that lets the whole row fit. */
const APPS_IN = ITEMS.filter((i) => i !== "|").length;
const fits = (want: number) => (typeof window === "undefined" ? want : Math.min(dockSize(want), Math.floor((view().w - 44 - RULE * (ITEMS.length - APPS_IN)) / APPS_IN) - GAP));

export function Dock({ day }: { day: number }) {
  const base = useOS((s) => s.dock), emptied = useOS((s) => s.emptied), magnify = useOS((s) => s.magnify), up = useOS((s) => s.launching);
  const running = useOS((s) => s.wins.filter((w) => !w.closing).map((w) => w.app).sort().join());
  const nav = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null), items = useRef<(HTMLElement | null)[]>([]);
  const st = useRef({ x: 0, k: 0, want: 0, raf: 0 });

  const layout = useCallback(() => {
    const el = bar.current;
    if (!el) return;
    const { x, k } = st.current, size0 = fits(base);
    const rest = ITEMS.map((i) => (i === "|" ? RULE : size0 + GAP)), total = rest.reduce((a, b) => a + b, 0);
    const left0 = (view().w - total) / 2;
    // it swells by as much as there is room for on both sides, so the ends never leave the screen
    const big = Math.min(118, size0 * 1.85, size0 + Math.max(0, ((left0 - PAD - 8) * 2 * size0) / REACH));
    // the row when the pointer is over the point p of it at rest: how wide each piece is, how wide all of it is, and how far
    // along it that point has moved
    const row = (p: number) => {
      let from = left0, grown = 0, under = 0;
      const size = rest.map((w, i) => {
        const d = Math.abs(p - from - w / 2), s = ITEMS[i] === "|" || d > REACH ? w : w + (big - size0) * k * Math.cos((d / REACH) * (Math.PI / 2)) ** 2;
        if (p >= from) under = grown + Math.min(1, (p - from) / w) * s;
        from += w; grown += s;
        return s;
      });
      return { size, grown, left: left0 + (total - grown) / 2, under };
    };
    // the row stays in the middle of the screen however it swells, so find the point that ends up under the pointer
    let lo = left0, hi = left0 + total;
    for (let i = 0; k && i < 16; i++) { const m = (lo + hi) / 2, r = row(m); if (r.left + r.under < x) lo = m; else hi = m; }
    const { size, grown } = row(k ? (lo + hi) / 2 : x);
    // the stylesheet centres it, and that holds from the first paint, before any of this has run
    el.style.width = `${grown + PAD * 2}px`;
    nav.current!.style.height = `${size0 + 16}px`;
    size.forEach((s, i) => { const n = items.current[i]; if (n) n.style.width = `${s}px`; });
  }, [base]);

  const run = useCallback(() => {
    const s = st.current;
    if (s.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last; last = now;
      s.k += (s.want - s.k) * (1 - Math.exp(-dt / 45));
      if (Math.abs(s.want - s.k) < 0.004) s.k = s.want;
      layout();
      s.raf = s.k === s.want && !s.want ? 0 : requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [layout]);

  useEffect(() => {
    layout();
    addEventListener("resize", layout);
    const s = st.current;
    return () => { removeEventListener("resize", layout); cancelAnimationFrame(s.raf); s.raf = 0; };
  }, [layout]);

  const on = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !magnify) return;
    st.current.x = at(e).x; st.current.want = 1; run();
  };
  return (
    <nav className="dock" aria-label="Dock" ref={nav} style={{ height: base + 16 }}>
      <div ref={bar} className="dock-bar" onPointerMove={on} onPointerEnter={on} onPointerLeave={() => { st.current.want = 0; run(); }}>
        {ITEMS.map((a, i) =>
          a === "|" ? (
            <i key={i} ref={(n) => void (items.current[i] = n)} className="rule" style={{ width: RULE }} />
          ) : (
            <Go
              key={a} ref={(n: HTMLElement | null) => void (items.current[i] = n)} data-app={a} data-up={up === a || undefined} data-on={running.split(",").includes(a) || undefined}
              className="dk" style={{ width: base + GAP }} aria-label={APPS[a].name} to={linkFor(a)} go={() => press(a)}
            >
              <span className="ic">
                <img src={a === "trash" && emptied ? "/os/icons/trash-empty.webp" : icon(a)} alt="" draggable={false} width={192} height={192} fetchPriority="low" />
                {a === "calendar" ? <b className="date">{day}</b> : null}
              </span>
              <span className="tip">{APPS[a].name}</span>
            </Go>
          ),
        )}
      </div>
    </nav>
  );
}
