"use client";

// Picking up a piece and dropping it into the ask. Shared by the first
// screen's cards and every stage's caption.

import { drag } from "./membrane";
import type { Piece } from "./work";

const MOVE = "cubic-bezier(0.77, 0, 0.175, 1)";
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

export const still = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const askBox = () => document.querySelector<HTMLElement>("[data-ask] .ask-box");

function slotRect() {
  const slot = document.querySelector<HTMLElement>("[data-ask-slot]");
  const r = slot?.getBoundingClientRect();
  if (r && r.width > 0 && r.bottom > 0 && r.top < innerHeight) return r;
  return askBox()?.getBoundingClientRect() ?? null;
}

function overAsk(x: number, y: number) {
  const r = askBox()?.getBoundingClientRect();
  if (!r) return false;
  const m = 28;
  return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
}

/** How close a point is to the ask: 0 far, 1 touching. */
function pullOf(x: number, y: number) {
  const r = askBox()?.getBoundingClientRect();
  if (!r) return 0;
  const gx = Math.max(r.left - x, 0, x - r.right);
  const gy = Math.max(r.top - y, 0, y - r.bottom);
  return Math.max(0, Math.min(1, 1 - Math.hypot(gx, gy) / 260));
}

export function makeGhost(p: Piece) {
  const g = document.createElement("div");
  g.className = "ghost";
  const img = document.createElement("img");
  img.src = p.thumb;
  img.alt = "";
  const s = document.createElement("span");
  s.textContent = p.title;
  g.append(img, s);
  (document.querySelector(".v4") ?? document.body).append(g);
  return g;
}

/** Flies the ghost into the ask, then tells the ask a piece landed. */
export function land(g: HTMLElement, p: Piece, at: { x: number; y: number }, via: "drag" | "button") {
  const done = () => {
    g.remove();
    window.dispatchEvent(new CustomEvent("v4:piece", { detail: { id: p.id, title: p.title, thumb: p.thumb, x: at.x, y: at.y, via } }));
  };
  window.dispatchEvent(new CustomEvent("v4:incoming"));
  const r = slotRect();
  if (!r || still()) return done();
  const gr = g.getBoundingClientRect();
  const tx = r.left + 8;
  const ty = r.top + r.height / 2 - (gr.height * 0.18) / 2;
  const a = g.animate(
    [
      { transform: getComputedStyle(g).transform, opacity: 1 },
      { transform: `translate3d(${tx}px, ${ty}px, 0) scale(0.18)`, opacity: 0.2 },
    ],
    { duration: 320, easing: MOVE, fill: "forwards" },
  );
  a.onfinish = done;
}

/** A button or a tap: the piece flies from where it is into the ask. */
export function send(p: Piece, from: DOMRect | null, at: { x: number; y: number }) {
  const g = makeGhost(p);
  g.style.transform = `translate3d(${from ? from.left + 12 : at.x}px, ${from ? from.top + 12 : at.y}px, 0)`;
  requestAnimationFrame(() => land(g, p, at, "button"));
}

/**
 * Starts a drag from a pointerdown. `touch` allows touch drags (the first
 * screen's cards are made to be dragged; elsewhere touch scrolls the page).
 * Returns nothing; a short press with no movement calls `onTap`.
 */
export function startDrag(e: React.PointerEvent, p: Piece, origin: HTMLElement | null, opts: { touch?: boolean; onTap?: () => void } = {}) {
  if (e.button !== 0) return;
  if (e.pointerType === "touch" && !opts.touch) return;
  const sx = e.clientX;
  const sy = e.clientY;
  let g: HTMLElement | null = null;
  let over = false;
  let rot = 0;
  let lastX = sx;
  const el = e.currentTarget as HTMLElement;
  const id = e.pointerId;

  const move = (ev: PointerEvent) => {
    if (!g) {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      g = makeGhost(p);
      el.setPointerCapture?.(id);
      document.documentElement.classList.add("dragging");
      drag.active = true;
    }
    ev.preventDefault();
    const vx = ev.clientX - lastX;
    lastX = ev.clientX;
    rot += (Math.max(-8, Math.min(8, vx * 0.6)) - rot) * 0.25;
    // Near the ask the piece shrinks, as if the membrane is already pulling it in.
    const pull = pullOf(ev.clientX, ev.clientY);
    const sc = 1 - 0.55 * pull * pull;
    g.style.transform = `translate3d(${ev.clientX - 88 * sc}px, ${ev.clientY - 60 * sc}px, 0) rotate(${(rot * (1 - pull)).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    drag.x = ev.clientX;
    drag.y = ev.clientY;
    over = overAsk(ev.clientX, ev.clientY);
    g.classList.toggle("over", over);
    window.dispatchEvent(new CustomEvent("v4:drag", { detail: { over } }));
  };
  const up = (ev: PointerEvent) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.documentElement.classList.remove("dragging");
    drag.active = false;
    window.dispatchEvent(new CustomEvent("v4:drag", { detail: { over: false } }));
    if (!g) {
      if (ev.type === "pointerup") opts.onTap?.();
      return;
    }
    const ghost = g;
    if (over && ev.type === "pointerup") {
      land(ghost, p, { x: ev.clientX, y: ev.clientY }, "drag");
    } else {
      const r = origin?.getBoundingClientRect();
      const a = ghost.animate(
        [
          { transform: ghost.style.transform, opacity: 1 },
          { transform: `translate3d(${(r?.left ?? sx) + 12}px, ${(r?.top ?? sy) + 12}px, 0) scale(0.9)`, opacity: 0 },
        ],
        { duration: 220, easing: OUT, fill: "forwards" },
      );
      a.onfinish = () => ghost.remove();
    }
  };
  window.addEventListener("pointermove", move, { passive: false });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}
