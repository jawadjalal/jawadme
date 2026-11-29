"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { send, startDrag, still } from "./drag";
import type { Media, Piece } from "./work";

// One piece, on its own stage. The piece runs at full width (live where it
// can be), its result is the type moment, and its caption can be picked up and
// dropped into the ask.

export function Stage({ p, flip }: { p: Piece; flip?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const long = (p.big?.length ?? 0) > 8;

  const cap = (
    <div className="s-cap" onPointerDown={(e) => !(e.target as HTMLElement).closest("a, button") && startDrag(e, p, root.current)}>
      {p.big ? (
        <div className="s-res">
          <p className={"s-big" + (long ? " long" : "")}>{p.big}</p>
          {p.result ? <p className="s-result">{p.result}</p> : null}
        </div>
      ) : null}
      <div className="s-text">
        <h3>
          <a href={p.href} target={p.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" onClick={() => track("work_open", { piece: p.id })}>
            {p.title}
          </a>
        </h3>
        {p.source ? <p className="s-source">{p.source}</p> : null}
        <p className="s-design">{p.design}</p>
        <button
          type="button"
          className="s-ask"
          onClick={(e) => send(p, root.current?.querySelector(".s-media")?.getBoundingClientRect() ?? null, { x: e.clientX, y: e.clientY })}
        >
          ask about this
        </button>
      </div>
    </div>
  );

  return (
    <section ref={root} id={p.id} className={`stage s-${p.stage}${flip ? " flip" : ""}${long ? " has-long" : ""}`} data-piece={p.id} data-title={p.title} aria-label={p.title}>
      {p.stage === "split" ? cap : null}
      <div
        className={`s-media n${p.media.length}`}
        {...(p.media.length > 2 ? { tabIndex: 0, role: "region", "aria-label": `${p.title}, scroll for more` } : {})}
        onPointerDown={(e) => {
          const t = e.target as HTMLElement;
          if (t.closest("iframe, .live")) return;
          startDrag(e, p, root.current);
        }}
      >
        {p.media.map((m, i) => (
          <MediaView key={i} m={m} piece={p.id} />
        ))}
      </div>
      {p.stage !== "split" ? cap : null}
    </section>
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

function MediaView({ m, piece }: { m: Media; piece: string }) {
  if (m.kind === "live") return <Live m={m} piece={piece} />;
  if (m.kind === "film") return <Film m={m} piece={piece} />;
  return <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading="lazy" decoding="async" draggable={false} />;
}

function Live({ m, piece }: { m: Extract<Media, { kind: "live" }>; piece: string }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useSeen(box, "400px");
  const [mount, setMount] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef(0);

  // Live pieces load after the page has painted, so the first screen never waits on them.
  useEffect(() => {
    if (!near || mount) return;
    const go = () => setMount(true);
    if (document.readyState === "complete") {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 1200 });
      else setTimeout(go, 300);
    } else window.addEventListener("load", go, { once: true });
  }, [near, mount]);

  const vars = { "--s": m.scale ?? 1, "--c": `${m.crop ?? 0}px` } as React.CSSProperties;

  return (
    <div
      ref={box}
      className={"live" + (loaded ? " on" : "")}
      style={vars}
      onPointerEnter={() => {
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => track("work_engaged", { piece, how: "live" }), 5000);
      }}
      onPointerLeave={() => clearTimeout(timer.current)}
    >
      <div className="live-in">
        <img src={m.poster} alt="" loading="lazy" draggable={false} />
        {mount ? <iframe src={m.src} title={m.title} loading="lazy" onLoad={() => setLoaded(true)} /> : null}
      </div>
    </div>
  );
}

function Film({ m, piece }: { m: Extract<Media, { kind: "film" }>; piece: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box, "0px", 0.4);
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

  const style = { "--z": m.zoom ?? 1, "--f": m.focus ?? "50% 50%" } as React.CSSProperties;

  return (
    <div ref={box} className="film" style={style}>
      <video ref={ref} src={m.src} poster={m.poster} muted loop playsInline preload="none" width={1280} height={720} aria-hidden="true" />
    </div>
  );
}
