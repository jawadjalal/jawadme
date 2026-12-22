"use client";

// The work on a curve you stand inside of, after outpacestudios.com: a closed ring of pictures, all one height, each at
// its own shape. A picture is cut into upright strips that sit on the ring, so it bends with it. The strips never move;
// the ring turns. Placed on the server, so it stands without scripts. Sizes are in picture heights (--h).

import { useEffect, useMemo, useRef } from "react";
import type { Piece } from "@/content/jj";

const GAP = 0.075;
const STEP = 0.11; // widest strip, in radians times the radius of a typical ring
const deg = (r: number) => (r * 180) / Math.PI;

function lay(pieces: Piece[]) {
  const total = pieces.reduce((s, p) => s + p.w / p.h + GAP, 0);
  const R = total / (2 * Math.PI);
  // the first piece faces you
  let at = -(pieces[0].w / pieces[0].h) / 2;
  return {
    R,
    cards: pieces.map((p) => {
      const w = p.w / p.h, n = Math.max(3, Math.ceil(w / (STEP * 2))), s = w / n;
      const strips = Array.from({ length: n }, (_, i) => ({ a: (at + s * (i + 0.5)) / R, x: s * i, s }));
      const mid = (at + w / 2) / R;
      at += w + GAP;
      return { p, w, mid, strips };
    }),
  };
}

const f = (v: number) => +v.toFixed(4);

export function Ring({ pieces }: { pieces: Piece[] }) {
  const { R, cards } = useMemo(() => lay(pieces), [pieces]);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const turn = useRef<(by: number) => void>(() => {});

  useEffect(() => {
    const el = stage.current!, rg = ring.current!;
    const links = [...rg.querySelectorAll<HTMLAnchorElement>("a")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a = calm ? 0 : 0.62, goal = 0, raf = 0, last = 0, v = 0, mode: "ease" | "drag" | "coast" = "ease";
    const px = () => rg.offsetHeight * R; // the ring's radius in px

    const place = () => {
      rg.style.setProperty("--spin", f(deg(a)) + "deg");
      links.forEach((l, i) => {
        const d = Math.atan2(Math.sin(cards[i].mid - a), Math.cos(cards[i].mid - a));
        l.style.visibility = Math.abs(d) > 1.05 ? "hidden" : "";
      });
    };
    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = 0;
      let more = true;
      if (mode === "ease") {
        a += (goal - a) * (1 - Math.exp(-dt * 4.2));
        more = Math.abs(goal - a) > 0.0004;
      } else if (mode === "coast") {
        a += v * dt;
        v *= Math.exp(-dt * 2.6);
        more = Math.abs(v) > 0.004;
      } else more = false;
      place();
      if (more) raf = requestAnimationFrame(frame);
    };
    const go = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    turn.current = (by) => {
      goal = (mode === "ease" ? goal : a) + by;
      mode = "ease";
      if (calm) a = goal;
      go();
    };

    let id = -1, x0 = 0, a0 = 0, far = 0, px1 = 0, t1 = 0;
    const down = (e: PointerEvent) => {
      if (e.button) return;
      id = e.pointerId;
      x0 = px1 = e.clientX;
      a0 = a;
      far = 0;
      v = 0;
      t1 = e.timeStamp;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      far = Math.max(far, Math.abs(dx));
      if (far < 5) return;
      if (mode !== "drag") {
        mode = "drag";
        el.dataset.drag = "";
        el.setPointerCapture(id);
      }
      a = a0 - dx / px();
      const dt = Math.max(1, e.timeStamp - t1) / 1000;
      v = v * 0.7 + (-(e.clientX - px1) / px() / dt) * 0.3;
      px1 = e.clientX;
      t1 = e.timeStamp;
      go();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      delete el.dataset.drag;
      if (mode === "drag") {
        mode = calm || e.timeStamp - t1 > 80 ? "drag" : "coast";
        v = Math.max(-1.6, Math.min(1.6, v));
        go();
      }
    };
    const click = (e: MouseEvent) => {
      if (far > 5) e.preventDefault();
      far = 0;
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      mode = "drag";
      a += e.deltaX / px();
      go();
    };
    const focus = (e: FocusEvent) => {
      const i = links.indexOf(e.target as HTMLAnchorElement);
      if (i < 0 || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const d = Math.atan2(Math.sin(cards[i].mid - a), Math.cos(cards[i].mid - a));
      el.scrollLeft = 0;
      mode = "coast"; // measure from where it stands
      turn.current(d);
    };
    place();
    go();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("focusin", focus);
    };
  }, [R, cards]);

  return (
    <section className="ring-wrap" aria-label="My work">
      <div className="stage" ref={stage}>
        <div className="ring" ref={ring} style={{ "--R": f(R) } as React.CSSProperties}>
          {cards.map(({ p, w, mid, strips }) => (
            <a key={p.key} href={p.href} aria-label={p.alt} draggable={false} style={{ visibility: Math.abs(Math.atan2(Math.sin(mid), Math.cos(mid))) > 1.05 ? "hidden" : undefined }}>
              {strips.map((s, i) => (
                <i
                  key={i}
                  style={{
                    width: `calc(var(--h) * ${f(s.s)} + 1px)`,
                    transform: `rotateY(${f(-deg(s.a))}deg) translate3d(-50%, 0, calc(var(--h) * ${f(-R)}))`,
                    backgroundImage: `url(${p.src})`,
                    backgroundSize: `calc(var(--h) * ${f(w)}) 100%`,
                    backgroundPosition: `calc(var(--h) * ${f(-s.x)}) 0`,
                  }}
                />
              ))}
              <span className="cap" style={{ transform: `rotateY(${f(-deg(mid))}deg) translate3d(-50%, 0, calc(var(--h) * ${f(-R)}))`, width: `calc(var(--h) * ${f(w)})` }}>
                <b>{p.name}</b> {p.kind}
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="steps">
        <button type="button" onClick={() => turn.current(-0.42)} aria-label="Turn left"><Arrow back /></button>
        <button type="button" onClick={() => turn.current(0.42)} aria-label="Turn right"><Arrow /></button>
      </div>
    </section>
  );
}

const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={back ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M3.5 10h13M11.5 5l5 5-5 5" />
  </svg>
);
