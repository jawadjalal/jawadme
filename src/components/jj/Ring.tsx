"use client";

// The ring: his work on curved cards round a cylinder, as on the hypjam landing. Written for this site from the same geometry: 12 places,
// 28 degree cards 30 degrees apart on the outside of a 1423 radius cylinder, seen from 1500 in front of the nearest card with the eye one
// card height above its centre. On desktop each card is six strips seated round the cylinder, so it bends as one surface; phones keep one
// flat plane. It steps on one card every few seconds and rests each card at the front, holds still under the pointer, turns on drag,
// swipe and the arrow keys, and never moves on its own under reduced motion. The ring itself is aria-hidden: the list under it carries the same work as links.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { RingCard } from "@/content/jj";

const PLACES = 12, RADIUS = 1423, CARD_W = 695, CARD_H = (CARD_W * 9) / 16, STEP = Math.PI / 6, ARC = (28 * Math.PI) / 180;
const PERSP = 1500, BACK = (100 * Math.PI) / 180, SLICES = 6, CARD_SECONDS = 4.5, CAP_H = 76, PHONE_CARD = 0.84;

/** Which card each place shows when place `centre` is at the front: the places run in order round the front, so the cards read in
 *  sequence, and places on the hidden back change card while out of sight. */
const assign = (centre: number, n: number, start: number) =>
  Array.from({ length: PLACES }, (_, i) => {
    const k = centre + ((((i - centre + 6) % PLACES) + PLACES) % PLACES) - 6;
    return (((k + start) % n) + n) % n;
  });

const open = (href: string) => {
  if (href.startsWith("/")) location.assign(href);
  else window.open(href, "_blank", "noopener,noreferrer");
};

function Face({ c, j }: { c: RingCard; j: number }) {
  let well: React.ReactNode;
  if (c.kind === "ads") well = c.ads!.map((a) => <img key={a} src={a} alt="" draggable={false} />);
  else if (c.kind === "film")
    well =
      j === 0 ? (
        <video autoPlay muted loop playsInline preload="metadata" poster={c.poster} src={c.src} />
      ) : (
        <span className="mirror" style={{ backgroundImage: `url(${c.poster})` }}>
          <canvas />
        </span>
      );
  else well = <img src={c.src} alt="" draggable={false} style={c.pos ? { objectPosition: c.pos } : undefined} />;
  return (
    <span className="rf">
      <span className={"rc rc-" + c.kind} style={{ "--pc": c.plate } as CSSProperties}>
        <span className="well">{well}</span>
      </span>
      <span className="cap">
        <span>
          <b>{c.name}</b>
          <em>{c.line}</em>
        </span>
        <b className="tag">{c.tag}</b>
      </span>
    </span>
  );
}

export function Ring({ cards, start = 0, label }: { cards: RingCard[]; start?: number; label: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const placeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [slots, setSlots] = useState(() => assign(0, cards.length, start));
  const [phone, setPhone] = useState(false);
  /* the pointer handler reads the current slots without re-running the effect */
  const slots_ = useRef(slots);
  slots_.current = slots;
  /* a switch between the bent strips and the one flat phone card re-seats the new strips */
  const refit = useRef(() => {});
  useLayoutEffect(() => refit.current(), [phone]);

  useEffect(() => {
    const stage = stageRef.current, spin = spinRef.current;
    if (!stage || !spin) return;
    const wide = matchMedia("(min-width:768px)"), rm = matchMedia("(prefers-reduced-motion: reduce)");
    let S = 1, R = RADIUS, big = true, idx = 0, cy = 0, visible = true, inView = true, hover = false, lastCentre = NaN;
    let drag = 0, dragX: number | null = null, downX = 0, moved = 0, last = performance.now();
    const shown: boolean[] = [];

    const steer = () => idx * STEP + drag / R;
    const rot = steer;
    /** a place's angle from the front, in -PI..PI */
    const off = (i: number) => {
      let a = (i * STEP - rot()) % (2 * Math.PI);
      if (a > Math.PI) a -= 2 * Math.PI;
      if (a < -Math.PI) a += 2 * Math.PI;
      return a;
    };
    const check = () => {
      const centre = Math.round(rot() / STEP);
      if (centre !== lastCentre) {
        lastCentre = centre;
        const next = assign(centre, cards.length, start);
        setSlots((prev) => (prev.every((v, i) => v === next[i]) ? prev : next));
      }
      /* places on the back of the ring leave the render tree, so only the front few cards are composited */
      placeRefs.current.forEach((el, i) => {
        if (!el) return;
        const on = Math.abs(off(i)) < BACK;
        if (shown[i] !== on) {
          shown[i] = on;
          el.style.display = on ? "" : "none";
        }
      });
    };
    const place = (ease: boolean) => {
      spin.style.transition = ease ? `transform ${rm.matches ? 0.2 : 0.9}s cubic-bezier(.65,0,.25,1)` : "none";
      spin.style.transform = `translate3d(${(stage.clientWidth / 2).toFixed(1)}px,${cy.toFixed(1)}px,${(-R).toFixed(1)}px) rotateY(${(-steer()).toFixed(5)}rad)`;
      check();
    };
    const fit = () => {
      const vw = stage.clientWidth;
      big = wide.matches;
      setPhone(!big);
      const CH = CARD_H;
      S = big ? Math.min(1.1, (vw * (vw < 1100 ? 0.52 : 0.4)) / CARD_W) : (PHONE_CARD * vw) / CARD_W;
      R = RADIUS * S * (big ? 1 : 1.14);
      const top = big ? 64 : 28;
      cy = top + (CH * S) / 2;
      stage.style.height = `${Math.round(top + CH * S + CAP_H + (big ? 24 : 16))}px`;
      stage.style.setProperty("--S", String(S));
      stage.style.setProperty("--pp", `${PERSP * S}px`);
      stage.style.setProperty("--ox", `${vw / 2}px`);
      stage.style.setProperty("--oy", `${cy - CH * S}px`);
      const W = CARD_W * S, H = CH * S, w = W / SLICES + 1.5;
      placeRefs.current.forEach((el, i) => {
        if (!el) return;
        const n = big ? SLICES : 1;
        for (let j = 0; j < n; j++) {
          const d = big ? ((j + 0.5 - SLICES / 2) * ARC) / SLICES : 0, x = big ? -w / 2 : -W / 2;
          const s = el.children[j] as HTMLElement | undefined;
          if (s) s.style.transform = `rotateY(${(i * STEP + d).toFixed(5)}rad) translateZ(${R.toFixed(1)}px) translate(${x.toFixed(1)}px,${(-H / 2).toFixed(1)}px)`;
        }
      });
    };
    /* the step: one card on every few seconds while the ring is on screen, nobody is touching it and motion is allowed */
    const stepper = window.setInterval(() => {
      if (rm.matches || !visible || hover || dragX !== null || performance.now() - last < CARD_SECONDS * 1000) return;
      idx += 1;
      last = performance.now();
      place(true);
    }, 500);
    const onVis = () => {
      visible = inView && document.visibilityState === "visible";
      stage.querySelectorAll("video").forEach((v) => (visible ? v.play().catch(() => {}) : v.pause()));
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      onVis();
    });
    io.observe(stage);
    function onResize() {
      fit();
      place(false);
    }
    const onMotion = () => onResize();
    const move = (e: PointerEvent) => {
      if (dragX === null) {
        const h = !!(e.target as HTMLElement).closest(".rp");
        if (h !== hover) {
          hover = h;
          last = performance.now();
        }
        return;
      }
      moved = Math.max(moved, Math.abs(e.clientX - downX));
      drag -= e.clientX - dragX;
      dragX = e.clientX;
      place(false);
    };
    let downPlace = -1;
    const down = (e: PointerEvent) => {
      const p = (e.target as HTMLElement).closest<HTMLElement>(".rp");
      if (e.button !== 0 || !p) return;
      downPlace = placeRefs.current.indexOf(p as HTMLDivElement);
      dragX = downX = e.clientX;
      moved = 0;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("grab");
    };
    const up = () => {
      if (dragX === null) return;
      if (moved < 6 && downPlace >= 0) {
        /* a press without a drag: the front card opens its work, a side card turns to the front */
        const a = off(downPlace), k = Math.round(a / STEP);
        drag = 0;
        if (k === 0) {
          const c = cards[slots_.current[downPlace]];
          if (c) open(c.href);
        } else idx += k;
      } else if (Math.abs(drag) > 40) idx += Math.sign(drag) * Math.max(1, Math.round(Math.abs(drag) / (STEP * R)));
      drag = 0;
      dragX = null;
      downPlace = -1;
      last = performance.now();
      place(true);
      stage.classList.remove("grab");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      idx += e.key === "ArrowRight" ? 1 : -1;
      last = performance.now();
      place(true);
    };
    const leave = () => {
      if (hover) {
        hover = false;
        last = performance.now();
      }
    };
    /* the film plays in the first strip of its card; the other strips copy its frames into a canvas, so one video decodes */
    const hooked = new WeakSet<HTMLVideoElement>();
    const hook = () => {
      if (!big) return;
      stage.querySelectorAll<HTMLVideoElement>(".rp video").forEach((v) => {
        if (hooked.has(v) || !("requestVideoFrameCallback" in v)) return;
        hooked.add(v);
        const frame = () => {
          if (!v.isConnected) return;
          const p = v.closest(".rp");
          if (p && v.readyState >= 2 && !v.paused) {
            p.querySelectorAll<HTMLElement>(".mirror").forEach((m) => {
              const c = m.firstElementChild as HTMLCanvasElement, w = m.clientWidth, h = m.clientHeight, d = Math.min(1.5, devicePixelRatio || 1);
              if (!w || !h || !v.videoWidth) return;
              if (c.width !== Math.round(w * d)) {
                c.width = Math.round(w * d);
                c.height = Math.round(h * d);
              }
              /* cover, as the video itself is fitted, so the strips line up */
              const k = Math.max(c.width / v.videoWidth, c.height / v.videoHeight), sw = c.width / k, sh = c.height / k;
              c.getContext("2d")!.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, c.width, c.height);
              m.setAttribute("data-live", "");
            });
          }
          v.requestVideoFrameCallback(frame);
        };
        v.requestVideoFrameCallback(frame);
      });
    };
    const tick = window.setInterval(() => {
      hook();
      if (visible) check();
    }, 500);
    refit.current = onResize;
    fit();
    place(false);
    stage.classList.add("on");
    const sizes = new ResizeObserver(onResize);
    sizes.observe(stage);
    rm.addEventListener("change", onMotion);
    wide.addEventListener("change", onResize);
    document.addEventListener("visibilitychange", onVis);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("keydown", onKey);
    return () => {
      clearInterval(stepper);
      clearInterval(tick);
      refit.current = () => {};
      io.disconnect();
      sizes.disconnect();
      rm.removeEventListener("change", onMotion);
      wide.removeEventListener("change", onResize);
      document.removeEventListener("visibilitychange", onVis);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("keydown", onKey);
    };
  }, [cards, start]);

  const n = phone ? 1 : SLICES;
  return (
    <section className="ring" aria-label={label}>
      <div
        className="rstage"
        ref={stageRef}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label={label + ". Use the arrow keys to turn it."}
        style={{ "--w": CARD_W, "--h": CARD_H, "--n": n, "--cap": CAP_H + "px" } as CSSProperties}
      >
        <div className="rview" aria-hidden="true">
          <div className="rspin" ref={spinRef}>
            <div className="rdrift">
              {Array.from({ length: PLACES }, (_, i) => {
                const c = cards[slots[i] % cards.length];
                return (
                  <div key={i} className="rp" ref={(el) => { placeRefs.current[i] = el; }}>
                    {Array.from({ length: n }, (_, j) => (
                      <i key={j} style={{ "--j": j } as CSSProperties}>
                        <Face c={c} j={j} />
                      </i>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <noscript>
        <style>{".jj .rstage{display:none}.jj .rlist.sr{position:static;width:auto;height:auto;clip-path:none;white-space:normal}"}</style>
      </noscript>
      <ul className="rlist sr">
        {cards.map((c) => (
          <li key={c.id}>
            <a href={c.href} {...(c.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
              <img src={c.kind === "ads" ? c.ads![0] : c.kind === "film" ? c.poster : c.src} alt={c.alt} loading="lazy" decoding="async" />
              <span>
                <b>{c.name}</b> {c.line}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
