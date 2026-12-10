"use client";

// The home carousel. One flat, sharp face per card on a ring, so the row bows toward the reader like Outpace's. It
// advances by itself every 5.5 s with an eased snap and pauses on hover, drag and focus. Drag turns it, a side card
// comes to the centre on click, and the centre card follows its link.

import { useEffect, useRef } from "react";
import type { Panel } from "@/content/jj";

const SLOTS = 12, STEP = (Math.PI * 2) / SLOTS, EVERY = 5500, SNAP = 650;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Slot = { el: HTMLDivElement; pic: HTMLDivElement; cap: HTMLDivElement; k: number | null; pn: number };

export function Drum({ panels }: { panels: Panel[] }) {
  const drumRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drum = drumRef.current!, ring = ringRef.current!;
    const N = panels.length;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slots: Slot[] = [];
    panels.forEach((pn) => (new Image().src = pn.img));
    let G = geo();
    let pos = 0, tween: { from: number; to: number; t0: number } | null = null, raf = 0, timer = 0;
    let hover = false, focus = false, down: { x: number; p: number; id: number } | null = null, moved = 0, lastX = 0, lastT = 0, vel = 0;

    function geo() {
      const m = innerWidth <= 860;
      const W = m ? Math.round(innerWidth * 0.72) : Math.round(Math.min(760, innerWidth * 0.53));
      const R = (W * (m ? 0.98 : 1.06)) / (2 * Math.sin(STEP / 2));
      return { m, W, H: Math.round((W * 9) / 16), R, P: W * (m ? 2.6 : 2.3) };
    }
    function build() {
      G = geo();
      ring.innerHTML = "";
      slots.length = 0;
      drum.style.perspective = G.P + "px";
      drum.style.height = G.H + (G.m ? 60 : 92) + "px";
      for (let i = 0; i < SLOTS; i++) {
        const el = document.createElement("div"), pic = document.createElement("div"), cap = document.createElement("div");
        el.className = "dface";
        pic.className = "dpic";
        cap.className = "dcap";
        el.style.width = G.W + "px";
        el.style.left = -G.W / 2 + "px";
        el.style.height = G.H + "px";
        el.dataset.slot = String(i);
        el.append(pic, cap);
        ring.appendChild(el);
        slots.push({ el, pic, cap, k: null, pn: 0 });
      }
    }
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    function layout() {
      const c = Math.round(pos);
      ring.style.transform = `translateZ(${-G.R}px)`;
      for (let i = 0; i < SLOTS; i++) {
        const k = c - 5 + mod(i - (c - 5), SLOTS), sl = slots[i];
        if (sl.k !== k) {
          sl.k = k;
          sl.pn = mod(k, N);
          const pn = panels[sl.pn];
          sl.pic.style.backgroundImage = `url(${pn.img})`;
          sl.cap.innerHTML = "<b>" + esc(pn.t) + "</b> " + esc(pn.d);
        }
        const d = k - pos;
        sl.el.style.display = Math.abs(d) > 3.2 ? "none" : "";
        sl.el.style.transform = `rotateY(${d * STEP}rad) translateZ(${G.R}px)`;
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
        if (hover || focus || down || document.hidden) arm();
        else goTo(Math.round(pos) + 1);
      }, EVERY);
    }
    const centreSlot = (el: EventTarget | null) => {
      const f = (el as HTMLElement | null)?.closest?.(".dface") as HTMLElement | null;
      return f ? slots[Number(f.dataset.slot)] : null;
    };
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
      pos = down.p - dx / (G.R * STEP * 0.62);
      const now = performance.now();
      vel = ((lastX - e.clientX) / (G.R * STEP * 0.62)) / Math.max(1, now - lastT);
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
