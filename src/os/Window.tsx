"use client";

import { memo, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Light } from "./art";
import { genie } from "./genie";
import { APPS } from "./registry";
import { BAR, close, dockSize, focus, minimise, move, useOS, view, zoom, type Box, type Win } from "./store";

const EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"] as const;
const MIN = { w: 300, h: 200 };

/** Where a window lands when it is let go against an edge of the screen. */
function tile(x: number, y: number): Box | null {
  const v = view(), h = v.h - BAR - dockSize() - 38, half = (v.w - 24) / 2;
  if (y < BAR + 2) return { x: 8, y: BAR + 8, w: v.w - 16, h };
  if (x < 6) return { x: 8, y: BAR + 8, w: half, h };
  if (x > v.w - 6) return { x: 16 + half, y: BAR + 8, w: half, h };
  return null;
}
const ghost = (b: Box | null) => {
  const g = document.getElementById("ghost");
  if (!g) return;
  g.dataset.on = b ? "1" : "";
  if (b) Object.assign(g.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
};

function Frame({ win, front, mission, children }: { win: Win; front: boolean; mission?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null), was = useRef(win.min), app = APPS[win.app];

  // down into the dock and back up again, as a sheet of ruled paper
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!!was.current === !!win.min) return;
    was.current = win.min;
    const to = document.querySelector(`[data-app="${win.app === "preview" ? "photos" : win.app === "reader" ? "compass" : win.app}"]`)?.getBoundingClientRect();
    const box = { x: win.x, y: win.y, w: win.w, h: win.h };
    if (win.min) {
      el.style.visibility = "hidden";
      if (to) genie(box, to, false);
    } else if (to) genie(box, to, true).then(() => (el.style.visibility = ""));
    else el.style.visibility = "";
  }, [win.min, win.app, win.x, win.y, win.w, win.h]);

  // the question turning into the calendar: the frame grows, what is in it is uncovered, and the photo travels
  useLayoutEffect(() => {
    const el = ref.current!, a = win.from;
    if (!a) return;
    move(win.id, { from: undefined });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const how = { duration: 620, easing: "cubic-bezier(.32, .72, 0, 1)", fill: "backwards" as const };
    el.animate([{ width: `${a.w}px`, height: `${a.h}px`, transform: `translate3d(${a.x}px,${a.y}px,0)` }, { width: `${win.w}px`, height: `${win.h}px`, transform: `translate3d(${win.x}px,${win.y}px,0)` }], how);
    const body = el.querySelector<HTMLElement>(".body")!;
    Object.assign(body.style, { width: `${win.w}px`, height: `${win.h}px` });
    body.animate([{ clipPath: `inset(0 ${win.w - a.w}px ${win.h - a.h}px 0 round 11px)` }, { clipPath: "inset(0 0 0 0 round 11px)" }], how).finished.then(() => Object.assign(body.style, { width: "", height: "" }), () => {});
    const face = body.querySelector<HTMLElement>("[data-face]");
    if (face && win.face) {
      const b = face.getBoundingClientRect(), o = el.getBoundingClientRect(), k = win.face.w / face.offsetWidth;
      face.style.transformOrigin = "0 0";
      face.animate([{ transform: `translate(${win.face.x - (b.x - o.x)}px,${win.face.y - (b.y - o.y)}px) scale(${k})` }, { transform: "none" }], how);
    }
    // it runs once, on the change of app
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.app]);

  useEffect(() => {
    if (front && !win.min) {
      const el = ref.current;
      if (!el || (el.contains(document.activeElement) && document.activeElement !== el)) return;
      const inner = () => { const k = el.querySelector<HTMLElement>("[data-keys]"); k?.focus({ preventScroll: true }); return !!k; };
      if (inner()) return;
      el.focus({ preventScroll: true });
      // the program is still on its way, and gets the keys when it lands, unless something else took them
      const wait = new MutationObserver(() => { if (document.activeElement !== el || inner()) wait.disconnect(); });
      wait.observe(el, { childList: true, subtree: true });
      return () => wait.disconnect();
    }
  }, [front, win.min]);

  const drag = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (mission) { e.preventDefault(); return; }
    focus(win.id);
    const t = e.target as HTMLElement, edge = t.dataset.edge;
    if (!edge && (!t.closest("[data-drag]") || t.closest("button,a,input,select,textarea,label"))) return;
    const el = ref.current!, sx = e.clientX, sy = e.clientY, v = view();
    let b: Box = { x: win.x, y: win.y, w: win.w, h: win.h }, land: Box | null = null, moved = false, from = b;
    const go = (m: PointerEvent) => {
      const dx = m.clientX - sx, dy = m.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      if (!moved) {
        moved = true;
        el.dataset.moving = "1";
        // pulling a zoomed window by its bar gives back its own size, under the pointer
        if (!edge && win.full) {
          from = { x: sx - win.full.w * ((sx - win.x) / win.w), y: win.y, w: win.full.w, h: win.full.h };
          el.style.width = `${from.w}px`; el.style.height = `${from.h}px`;
        }
      }
      b = { ...from };
      if (!edge) {
        b.x = from.x + dx;
        b.y = Math.max(BAR, Math.min(from.y + dy, v.h - 60));
        land = app.fixed ? null : tile(m.clientX, m.clientY);
        ghost(land);
      } else {
        if (edge.includes("e")) b.w = Math.max(MIN.w, win.w + dx);
        if (edge.includes("s")) b.h = Math.max(MIN.h, win.h + dy);
        if (edge.includes("w")) { b.w = Math.max(MIN.w, win.w - dx); b.x = win.x + win.w - b.w; }
        if (edge.includes("n")) { const y = Math.max(BAR, win.y + dy); b.h = Math.max(MIN.h, win.y + win.h - y); b.y = win.y + win.h - b.h; }
        el.style.width = `${b.w}px`; el.style.height = `${b.h}px`;
      }
      el.style.transform = `translate3d(${b.x}px,${b.y}px,0)`;
    };
    const up = () => {
      removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      document.body.style.userSelect = "";
      delete el.dataset.moving;
      ghost(null);
      if (!moved) return;
      if (land) move(win.id, { ...land, full: win.full ?? { x: win.x, y: win.y, w: win.w, h: win.h } });
      else move(win.id, { ...b, full: undefined });
    };
    document.body.style.userSelect = "none";
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };

  return (
    <section
      ref={ref}
      role="dialog"
      aria-label={win.title ?? app.name}
      tabIndex={-1}
      className="win"
      data-app-win={win.app}
      data-front={front || undefined}
      data-closing={win.closing || undefined}
      data-mission={mission ? "" : undefined}
      aria-hidden={win.min || undefined}
      inert={win.min || undefined}
      style={{ width: win.w, height: win.h, zIndex: win.z, transform: mission ?? `translate3d(${win.x}px,${win.y}px,0)` }}
      onPointerDown={drag}
      onDoubleClick={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("[data-drag]") && !t.closest("button,a,input")) zoom(win.id);
      }}
    >
      <div className="win-in">
        {win.app !== "alert" ? (
          <div className="lights">
            <button className="lt r" aria-label="Close" onClick={() => close(win.id)}><Light i={0} /></button>
            <button className="lt y" aria-label="Minimise" disabled={app.fixed} onClick={() => minimise(win.id)}><Light i={1} /></button>
            <button className="lt g" aria-label="Zoom" disabled={app.fixed} onClick={() => zoom(win.id)}><Light i={2} /></button>
          </div>
        ) : null}
        <div className="body">{children}</div>
      </div>
      {app.fixed ? null : EDGES.map((d) => <i key={d} className={`edge ${d}`} data-edge={d} />)}
    </section>
  );
}

export const Window = memo(function Window(p: { win: Win; mission?: string; children: ReactNode }) {
  const front = useOS((s) => s.front === p.win.id);
  return <Frame {...p} front={front} />;
});
