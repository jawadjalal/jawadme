"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { drag } from "./membrane";
import type { Media, Piece } from "./work";

const MOVE = "cubic-bezier(0.77, 0, 0.175, 1)";
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const still = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function askRect() {
  const slot = document.querySelector<HTMLElement>("[data-ask-slot]");
  const r = slot?.getBoundingClientRect();
  if (r && r.width > 0 && r.bottom > 0 && r.top < innerHeight) return r;
  return document.querySelector<HTMLElement>("[data-ask] .ask-box")?.getBoundingClientRect() ?? null;
}

function overAsk(x: number, y: number) {
  const r = document.querySelector<HTMLElement>("[data-ask] .ask-box")?.getBoundingClientRect();
  if (!r) return false;
  const m = 28;
  return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
}

function makeGhost(p: Piece) {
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
function land(g: HTMLElement, p: Piece, from: { x: number; y: number }, via: "drag" | "button") {
  const done = () => {
    g.remove();
    window.dispatchEvent(new CustomEvent("v4:piece", { detail: { id: p.id, title: p.title, thumb: p.thumb, x: from.x, y: from.y, via } }));
  };
  const r = askRect();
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

export function Tile({ p, index }: { p: Piece; index: number }) {
  const root = useRef<HTMLElement>(null);

  // Drag a piece by its caption (or its picture, with a mouse) into the ask.
  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("a, button, iframe")) return;
    const onMedia = Boolean(target.closest(".t-media"));
    if (onMedia && e.pointerType === "touch") return;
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
      const vx = ev.clientX - lastX;
      lastX = ev.clientX;
      rot += (Math.max(-8, Math.min(8, vx * 0.6)) - rot) * 0.25;
      // Near the ask the piece shrinks, as if the membrane is already pulling it in,
      // so it never sits on top of what the visitor is about to type.
      const ar = document.querySelector<HTMLElement>("[data-ask] .ask-box")?.getBoundingClientRect();
      let pull = 0;
      if (ar) {
        const gx = Math.max(ar.left - ev.clientX, 0, ev.clientX - ar.right);
        const gy = Math.max(ar.top - ev.clientY, 0, ev.clientY - ar.bottom);
        pull = Math.max(0, Math.min(1, 1 - Math.hypot(gx, gy) / 260));
      }
      const sc = 1 - 0.55 * pull * pull;
      g.style.transform = `translate3d(${ev.clientX - 88 * sc}px, ${ev.clientY - 60 * sc}px, 0) rotate(${(rot * (1 - pull)).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      drag.x = ev.clientX;
      drag.y = ev.clientY;
      const o = overAsk(ev.clientX, ev.clientY);
      if (o !== over) over = o;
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
      if (!g) return;
      const ghost = g;
      if (over && ev.type === "pointerup") {
        land(ghost, p, { x: ev.clientX, y: ev.clientY }, "drag");
      } else {
        const r = root.current?.getBoundingClientRect();
        const a = ghost.animate(
          [
            { transform: ghost.style.transform, opacity: 1 },
            { transform: `translate3d(${(r?.left ?? sx) + 24}px, ${(r?.top ?? sy) + 24}px, 0) scale(0.9)`, opacity: 0 },
          ],
          { duration: 220, easing: OUT, fill: "forwards" },
        );
        a.onfinish = () => ghost.remove();
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function askAbout(e: React.MouseEvent<HTMLButtonElement>) {
    const r = (e.currentTarget.closest(".tile")?.querySelector(".t-media") as HTMLElement | null)?.getBoundingClientRect();
    const g = makeGhost(p);
    const x = r ? r.left + 12 : e.clientX;
    const y = r ? r.top + 12 : e.clientY;
    g.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    // One frame on the tile so the flight has somewhere to start from.
    requestAnimationFrame(() => land(g, p, { x: e.clientX, y: e.clientY }, "button"));
  }

  const lead = index === 0;

  return (
    <article
      ref={root}
      id={p.id}
      className={`tile t-${p.shape}`}
      data-piece={p.id}
      data-title={p.title}
      onPointerDown={onPointerDown}
    >
      {p.big ? (
        <p className="t-big" aria-hidden="true">
          {p.big}
        </p>
      ) : null}
      <div
        className={`t-media n${p.media.length}`}
        {...(p.media.length > 2 ? { tabIndex: 0, role: "region", "aria-label": `${p.title}, scroll for more` } : {})}
      >
        {p.media.map((m, i) => (
          <MediaView key={i} m={m} piece={p.id} lead={lead && i === 0} />
        ))}
      </div>
      <div className="t-cap">
        <div className="t-head">
        <h3>
          <a href={p.href} target={p.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" onClick={() => track("work_open", { piece: p.id })}>
            {p.title}
          </a>
        </h3>
        {p.big ? <p className="sr">{p.big}</p> : null}
        {p.result ? <p className="t-result">{p.result}</p> : null}
        </div>
        <div className="t-body">
        {p.source ? <p className="t-source">{p.source}</p> : null}
        <p className="t-design">{p.design}</p>
        <button type="button" className="t-ask" onClick={askAbout}>
          ask about this
        </button>
        </div>
      </div>
    </article>
  );
}

function useSeen(el: React.RefObject<HTMLElement | null>, margin: string, threshold = 0) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(([en]) => setSeen(en.isIntersecting), { rootMargin: margin, threshold });
    io.observe(node);
    return () => io.disconnect();
  }, [el, margin, threshold]);
  return seen;
}

function MediaView({ m, piece, lead }: { m: Media; piece: string; lead: boolean }) {
  if (m.kind === "live") return <Live m={m} piece={piece} lead={lead} />;
  if (m.kind === "film") return <Film m={m} piece={piece} lead={lead} />;
  return <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading={lead ? "eager" : "lazy"} decoding="async" draggable={false} />;
}

function Live({ m, piece, lead }: { m: Extract<Media, { kind: "live" }>; piece: string; lead: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useSeen(box, "300px");
  const [mount, setMount] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef(0);

  // Live pieces load after the page has painted, so the first screen is never waiting on them.
  useEffect(() => {
    if (!near || mount) return;
    const go = () => setMount(true);
    if (document.readyState === "complete") {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 1200 });
      else setTimeout(go, 300);
    } else window.addEventListener("load", go, { once: true });
  }, [near, mount]);

  return (
    <div
      ref={box}
      className={"live" + (loaded ? " on" : "")}
      onPointerEnter={() => {
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => track("work_engaged", { piece, how: "live" }), 5000);
      }}
      onPointerLeave={() => clearTimeout(timer.current)}
    >
      <img src={m.poster} alt="" width={1280} height={720} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"} draggable={false} />
      {mount ? <iframe src={m.src} title={m.title} loading="lazy" onLoad={() => setLoaded(true)} /> : null}
    </div>
  );
}

function Film({ m, piece, lead }: { m: Extract<Media, { kind: "film" }>; piece: string; lead: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box, "0px", 0.5);
  const played = useRef(0);
  const sent = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || still()) return;
    if (seen) {
      v.play().catch(() => {});
      const t0 = performance.now();
      return () => {
        played.current += performance.now() - t0;
        if (!sent.current && played.current > 5000) {
          sent.current = true;
          track("work_engaged", { piece, how: "film" });
        }
        v.pause();
      };
    }
  }, [seen, piece]);

  return (
    <div ref={box} className="film">
      <video ref={ref} src={m.src} poster={m.poster} muted loop playsInline preload={lead ? "metadata" : "none"} width={1920} height={1080} aria-hidden="true" />
    </div>
  );
}
