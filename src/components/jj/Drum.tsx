"use client";

// The home carousel. One flat face per card on a ring: the row bows toward the reader through a clip-path arc, never
// a per-strip transform (Safari will not repaint 3D children). Only the faces near the front hold a picture, so
// twelve live cards never sit in memory at once. It advances by itself every 5.5 s, pauses on hover, drag, focus,
// when off screen and under reduced motion, and a drag settles on the nearest card. A side card comes to the
// centre on click, and the centre card follows its link.

import { useEffect, useRef } from "react";
import type { Panel } from "@/content/jj";

const SLOTS = 12, EVERY = 5500, SNAP = 650;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const portrait = (img: string) => img.replace(/\.jpg$/, "-m.jpg");

type Slot = { el: HTMLDivElement; sh: HTMLDivElement; k: number | null; pn: number; filled: string; w: number };

function geo() {
  const m = innerWidth <= 860;
  const step = m ? 0.244 : 0.314;
  const W = m ? Math.round(Math.min(innerWidth * 0.86, 560)) : Math.round(Math.min(1.12, innerWidth / 1440) * 620);
  const H = Math.round((W * (m ? 760 : 630)) / (m ? 600 : 1120));
  return { m, step, W, H, R: ((m ? 1.012 : 1.055) * W) / Math.sin(step), P: (m ? 4.2 : 4) * W, tilt: m ? 0 : -6 };
}

export function Drum({ panels }: { panels: Panel[] }) {
  const drumRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drum = drumRef.current!, ring = ringRef.current!;
    const N = panels.length;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slots: Slot[] = [];
    let G = geo();
    let pos = 0, tween: { from: number; to: number; t0: number } | null = null, raf = 0, timer = 0;
    let hover = false, focus = false, offscreen = false;
    let down: { x: number; p: number; id: number } | null = null, moved = 0, lastX = 0, lastT = 0, vel = 0;
    const src = (img: string) => (G.m ? portrait(img) : img);
    const preload = () => panels.forEach((pn) => (new Image().src = src(pn.img)));

    function build() {
      G = geo();
      ring.innerHTML = "";
      slots.length = 0;
      drum.style.perspective = G.P + "px";
      drum.style.height = Math.round(G.H * 1.08 + 70) + "px";
      drum.style.perspectiveOrigin = `50% ${30 + G.H * 0.3}px`;
      ring.style.top = "30px";
      for (let i = 0; i < SLOTS; i++) {
        const sh = document.createElement("div"), el = document.createElement("div");
        sh.className = "dsh";
        el.className = "dface";
        el.dataset.slot = String(i);
        ring.append(sh, el);
        slots.push({ el, sh, k: null, pn: 0, filled: "", w: 0 });
      }
      preload();
    }
    function size(sl: Slot) {
      if (sl.w === G.W) return;
      sl.w = G.W;
      const { W: w, H: h } = G, d = Math.max(3, w * 0.009);
      sl.el.style.width = w + "px";
      sl.el.style.height = h + "px";
      sl.el.style.left = -w / 2 + "px";
      sl.el.style.clipPath = `path('M0 ${d} Q${w / 2} ${-d} ${w} ${d} L${w} ${h - d} Q${w / 2} ${h + d} 0 ${h - d} Z')`;
      sl.sh.style.width = w * 0.86 + "px";
      sl.sh.style.height = "44px";
      sl.sh.style.left = -w * 0.43 + "px";
      sl.sh.style.top = h - 8 + "px";
    }
    function layout() {
      const c = Math.round(pos), te = G.tilt;
      ring.style.transform = `translateY(${(G.R * Math.sin((te * Math.PI) / 180)).toFixed(1)}px) translateZ(${-G.R}px) rotateX(${te}deg)`;
      for (let i = 0; i < SLOTS; i++) {
        const k = c - 5 + mod(i - (c - 5), SLOTS), sl = slots[i], d = k - pos, th = d * G.step;
        if (sl.k !== k) {
          sl.k = k;
          sl.pn = mod(k, N);
          sl.filled = "";
        }
        const near = Math.abs(d) < 2.6, want = near ? src(panels[sl.pn].img) : "";
        if (sl.filled !== want) {
          sl.el.style.backgroundImage = want ? `url(${want})` : "none";
          sl.filled = want;
        }
        size(sl);
        const cen = Math.max(0, 1 - Math.abs(d) / 0.7);
        sl.el.style.display = near ? "" : "none";
        sl.sh.style.display = near ? "" : "none";
        sl.el.style.opacity = String(0.9 + 0.1 * cen);
        sl.el.style.transform = `rotateY(${th}rad) translateZ(${G.R}px)`;
        sl.sh.style.transform = `rotateY(${th}rad) translateZ(${G.R - 3}px)`;
        sl.sh.style.opacity = String(cen * 0.55);
        sl.el.classList.toggle("mid", Math.abs(d) < 0.5);
      }
    }
    function goTo(to: number) {
      if (RM) {
        pos = to;
        tween = null;
        layout();
      } else tween = { from: pos, to, t0: performance.now() };
      arm();
    }
    function arm() {
      clearTimeout(timer);
      if (RM) return;
      timer = window.setTimeout(() => {
        if (hover || focus || down || offscreen || document.hidden) arm();
        else goTo(Math.round(pos) + 1);
      }, EVERY);
    }
    const centreSlot = (el: EventTarget | null) => {
      const f = (el as HTMLElement | null)?.closest?.(".dface") as HTMLElement | null;
      return f ? slots[Number(f.dataset.slot)] : null;
    };
    const io = new IntersectionObserver(([e]) => (offscreen = !e.isIntersecting));
    io.observe(drum);
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      tween = null;
      down = { x: e.clientX, p: pos, id: e.pointerId };
      moved = 0;
      lastX = e.clientX;
      lastT = performance.now();
      vel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      moved = Math.max(moved, Math.abs(dx));
      if (moved >= 5) drum.classList.add("dragging");
      pos = down.p - dx / (G.R * G.step * 0.62);
      const now = performance.now();
      vel = ((lastX - e.clientX) / (G.R * G.step * 0.62)) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
    };
    const onUp = (e: PointerEvent) => {
      drum.classList.remove("dragging");
      const was = down;
      down = null;
      if (!was) return;
      if (moved < 5) {
        const sl = centreSlot(e.target);
        if (sl && sl.k !== null) {
          if (Math.abs(sl.k - pos) < 0.5) {
            const pn = panels[sl.pn];
            if (pn.href) pn.href.startsWith("http") ? window.open(pn.href, "_blank", "noopener") : (location.href = pn.href);
          } else goTo(sl.k);
        }
        return;
      }
      goTo(Math.round(pos + Math.max(-1.5, Math.min(1.5, vel * 220))));
    };
    const onHover = (e: PointerEvent) => {
      hover = e.type === "pointerenter" && e.pointerType === "mouse";
      if (e.type === "pointermove" && !down) {
        const sl = centreSlot(e.target);
        drum.style.cursor = sl && sl.k !== null && Math.abs(sl.k - pos) < 0.5 && !panels[sl.pn].href ? "" : "pointer";
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const t = tween ? tween.to : Math.round(pos);
      if (e.key === "ArrowRight") goTo(t + 1);
      if (e.key === "ArrowLeft") goTo(t - 1);
      if (e.key === "Enter") {
        const h = panels[mod(Math.round(pos), N)].href;
        if (h) window.open(h, h.startsWith("http") ? "_blank" : "_self", "noopener");
      }
    };
    const onFocus = () => (focus = true);
    const onBlur = () => (focus = false);
    const onResize = () => build();
    drum.addEventListener("pointerdown", onDown);
    drum.addEventListener("pointermove", onMove);
    drum.addEventListener("pointermove", onHover);
    drum.addEventListener("pointerenter", onHover);
    drum.addEventListener("pointerleave", onHover);
    addEventListener("pointerup", onUp);
    drum.addEventListener("keydown", onKey);
    drum.addEventListener("focus", onFocus);
    drum.addEventListener("blur", onBlur);
    addEventListener("resize", onResize);
    build();
    arm();
    const frame = (now: number) => {
      if (tween) {
        const t = Math.min(1, (now - tween.t0) / SNAP);
        pos = tween.from + (tween.to - tween.from) * ease(t);
        if (t >= 1) tween = null;
      }
      layout();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      drum.removeEventListener("pointerdown", onDown);
      drum.removeEventListener("pointermove", onMove);
      drum.removeEventListener("pointermove", onHover);
      drum.removeEventListener("pointerenter", onHover);
      drum.removeEventListener("pointerleave", onHover);
      removeEventListener("pointerup", onUp);
      drum.removeEventListener("keydown", onKey);
      drum.removeEventListener("focus", onFocus);
      drum.removeEventListener("blur", onBlur);
      removeEventListener("resize", onResize);
    };
  }, [panels]);

  return (
    <div className="drum" ref={drumRef} tabIndex={0} aria-roledescription="carousel" aria-label="hypJam, my ads, and a few things about me">
      <div className="ring" ref={ringRef} />
      <ul className="sr">
        {panels.map((p) => (
          <li key={p.img}>{p.href ? <a href={p.href}>{p.alt}</a> : p.alt}</li>
        ))}
      </ul>
    </div>
  );
}
