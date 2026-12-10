"use client";

// Outpace's outward-curved carousel, ported from the hypJam r5 landing: each panel is cut into vertical strips set on
// the inside of a ring, so the row bows away from the reader. Drag turns it 1:1, scroll turns it slowly, hover lifts a
// panel. Clicking a side panel brings it to the front; clicking the front one follows its link.

import { useEffect, useRef } from "react";
import type { Panel } from "@/content/jj";

const SLOTS = 12, STRIPS = 16, STEP = (Math.PI * 2) / SLOTS;
const mod = (a: number, n: number) => ((a % n) + n) % n;

type Slot = { k: number | null; pn: number; strips: HTMLDivElement[]; capL: HTMLDivElement; capR: HTMLDivElement; lift: number };

export function Drum({ panels }: { panels: Panel[] }) {
  const drumRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drum = drumRef.current!, ring = ringRef.current!;
    const N = panels.length;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let G = geo();
    const slots: Slot[] = [];
    let auto = 0, drag = 0, vel = 0, hover = -1, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0;
    let anim: (() => void) | null = null;
    let down: { x: number; d: number } | null = null, moved = 0;

    function geo() {
      const m = innerWidth <= 860;
      const k = m ? Math.min(1, (innerWidth - 60) / 527) * 0.62 : Math.min(1, innerWidth / 1440) * 1.12;
      const W = Math.round(527 * (m ? 0.62 : k) * (m ? Math.min(1.25, innerWidth / 390) : 1));
      const s = W / 527;
      return { m, W, H: Math.round((W * 297) / 527), R: 1114 * s, P: 1723 * s, tilt: -6 };
    }
    function build() {
      G = geo();
      ring.innerHTML = "";
      slots.length = 0;
      drum.style.perspective = G.P + "px";
      const sw = G.W / STRIPS;
      for (let i = 0; i < SLOTS; i++) {
        const strips: HTMLDivElement[] = [];
        for (let j = 0; j < STRIPS; j++) {
          const e = document.createElement("div");
          e.className = "strip";
          e.dataset.slot = String(i);
          e.style.width = sw + 2 + "px";
          e.style.height = G.H + "px";
          e.style.backgroundSize = G.W + "px " + G.H + "px";
          e.style.backgroundPosition = -j * sw + "px 0";
          ring.appendChild(e);
          strips.push(e);
        }
        const capL = document.createElement("div"), capR = document.createElement("div");
        capL.className = "cap";
        capR.className = "cap r";
        ring.append(capL, capR);
        slots.push({ k: null, pn: 0, strips, capL, capR, lift: 0 });
      }
      const top = Math.round(G.H * 0.12) + 8;
      ring.style.top = top + "px";
      drum.style.perspectiveOrigin = "50% " + (top + G.H * 0.12) + "px";
    }
    const P = () => auto + drag + scrollY / 900;
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    function layout() {
      const p = P(), c = Math.round(p), sw = G.W / STRIPS, half = G.W / G.R / 2;
      ring.style.transform = `translateZ(${-G.R}px) rotateX(${G.tilt + my * 1.6}deg) rotateY(${mx * 2.2}deg)`;
      for (let i = 0; i < SLOTS; i++) {
        const k = c - 5 + mod(i - (c - 5), SLOTS), sl = slots[i];
        if (sl.k !== k) {
          sl.k = k;
          sl.pn = mod(k, N);
          const pn = panels[sl.pn];
          sl.strips.forEach((e) => (e.style.backgroundImage = `url(${pn.img})`));
          sl.capL.innerHTML = esc(pn.t) + "<small>" + esc(pn.d) + "</small>";
          sl.capR.innerHTML = esc(pn.r) + (pn.rs ? "<small>" + esc(pn.rs) + "</small>" : "");
        }
        const th = (k - p) * STEP;
        sl.lift += ((hover === i ? 14 : 0) - sl.lift) * 0.18;
        const R = G.R + sl.lift;
        sl.strips.forEach((e, j) => {
          const a = th + ((j + 0.5) / STRIPS - 0.5) * (G.W / G.R);
          e.style.transform = `rotateY(${a}rad) translate3d(${-sw / 2}px,0,${R}px)`;
        });
        const cy = G.H + (G.m ? 10 : 14);
        sl.capL.style.transform = `rotateY(${th - half + 120 / G.R}rad) translate3d(-120px,${cy}px,${G.R}px)`;
        sl.capL.style.width = "240px";
        sl.capR.style.transform = `rotateY(${th + half - 70 / G.R}rad) translate3d(-70px,${cy}px,${G.R}px)`;
        sl.capR.style.width = "140px";
        const vis = Math.abs(th) < 1.25;
        sl.capL.style.opacity = sl.capR.style.opacity = vis ? "1" : "0";
        sl.capL.style.color = hover === i ? "#000" : "";
      }
    }
    function goTo(k: number) {
      const from = drag, to = drag + (k - P()), t0 = performance.now();
      anim = () => {
        const q = Math.min(1, (performance.now() - t0) / 650), e = 1 - Math.pow(1 - q, 3);
        drag = from + (to - from) * e;
        if (q >= 1) anim = null;
      };
    }
    function follow(pn: Panel) {
      if (!pn.href) return;
      if (pn.href.startsWith("http")) window.open(pn.href, "_blank", "noopener");
      else location.href = pn.href;
    }
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, d: drag };
      moved = 0;
      vel = 0;
      anim = null;
      drum.setPointerCapture(e.pointerId);
      drum.classList.add("dragging");
    };
    const onMove = (e: PointerEvent) => {
      const r = drum.getBoundingClientRect();
      tmx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      tmy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (down) {
        const dx = e.clientX - down.x;
        moved = Math.max(moved, Math.abs(dx));
        const nd = down.d - dx / (G.R * STEP);
        vel = (nd - drag) / 16;
        drag = nd;
      } else {
        const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        hover = el && el.classList.contains("strip") ? Number(el.dataset.slot) : -1;
        drum.style.cursor = hover >= 0 && slots[hover] && Math.abs((slots[hover].k ?? 0) - P()) < 0.5 && panels[slots[hover].pn].href ? "pointer" : "";
      }
    };
    const onLeave = () => {
      hover = -1;
      tmx = tmy = 0;
    };
    const onUp = (e: PointerEvent) => {
      drum.classList.remove("dragging");
      const was = down;
      down = null;
      if (!was || moved >= 5) return;
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (!el || !el.classList.contains("strip")) return;
      const sl = slots[Number(el.dataset.slot)];
      if (Math.abs((sl.k ?? 0) - P()) < 0.5) follow(panels[sl.pn]);
      else goTo(sl.k ?? 0);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(Math.round(P()) + 1);
      if (e.key === "ArrowLeft") goTo(Math.round(P()) - 1);
      if (e.key === "Enter") follow(panels[mod(Math.round(P()), N)]);
    };
    const onResize = () => build();
    drum.addEventListener("pointerdown", onDown);
    drum.addEventListener("pointermove", onMove);
    drum.addEventListener("pointerleave", onLeave);
    drum.addEventListener("pointerup", onUp);
    drum.addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    build();
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!down && !RM) {
        auto += dt * (hover >= 0 ? 0.00001 : 0.000035);
        drag += vel * dt;
        vel *= 0.92;
        if (Math.abs(vel) < 1e-5) vel = 0;
      }
      if (anim) anim();
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;
      layout();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      drum.removeEventListener("pointerdown", onDown);
      drum.removeEventListener("pointermove", onMove);
      drum.removeEventListener("pointerleave", onLeave);
      drum.removeEventListener("pointerup", onUp);
      drum.removeEventListener("keydown", onKey);
      removeEventListener("resize", onResize);
    };
  }, [panels]);

  return (
    <div className="drum" ref={drumRef} tabIndex={0} aria-roledescription="carousel" aria-label="hypJam, my ads, and a few things about me">
      <div className="ring" ref={ringRef} />
      <ul className="sr">
        {panels.map((p) => (
          <li key={p.img}>
            {p.href ? <a href={p.href}>{p.alt}</a> : p.alt}
          </li>
        ))}
      </ul>
    </div>
  );
}
