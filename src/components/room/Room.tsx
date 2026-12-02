"use client";

// The home page: three walls of frames, the way alimdesigner.com hangs its work, each one a single screen. A scroll
// moves wall to wall (ads, work, pricing); a click looks closer at one frame, and from there a scroll or the arrow
// keys walk frame by frame; Esc steps back to the wall. A mouse drag looks around; a finger drags a wide wall along.
// CSS 3D, not WebGL, so type and video stay sharp and nothing renders while nothing moves.

import { useCallback, useEffect, useRef, useState } from "react";
import { FRAME_H, ROOMS, ROOMS_NARROW, ROOM_IDS, type Piece, type RoomId } from "@/content/room";
import { BOOK } from "@/content/file";
import { IDENTITY } from "@/lib/profile";

const ARC = (40 * Math.PI) / 180; // every wall bends gently, so the whole of it shows at once

// phones hang some walls differently
let NARROW = false;
const list = (id: RoomId, narrow = NARROW) => (narrow ? ROOMS_NARROW : ROOMS)[id];
const size = (p: Piece) => ({ w: p.w, h: p.h ?? FRAME_H });

type Cam = { phi: number; d: number; y: number; pitch: number; look: number };
type Phase = "intro" | "room";

function bend(pieces: Piece[]) {
  const total = Math.max(...pieces.map((p) => p.x! + p.w / 2));
  const top = Math.min(...pieces.map((p) => p.y! - size(p).h / 2));
  const R = total / ARC;
  return { R, theta: pieces.map((p) => (p.x! - total / 2) / R), ys: pieces.map((p) => p.y!), total, tall: -2 * top };
}
type Wall = ReturnType<typeof bend>;
const BUILT = [false, true].map(
  (narrow) => Object.fromEntries(ROOM_IDS.map((id) => [id, bend(list(id, narrow))])) as Record<RoomId, Wall>,
);
const wall = (id: RoomId) => BUILT[NARROW ? 1 : 0][id];
// a wall wider than this (per unit of height) runs off the right of a phone and is dragged along
const runs = (id: RoomId) => wall(id).total / wall(id).tall > 1.4;
const NEXT: Partial<Record<RoomId, RoomId>> = { ads: "work", work: "pricing" };
const SAY: Record<RoomId, string> = { ads: "the ads", work: "the work", pricing: "pricing" };
const HASH: Record<string, RoomId> = { work: "work", pricing: "pricing", about: "pricing", contact: "pricing" };

export function Room() {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const vids = useRef<Record<string, HTMLVideoElement | null>>({});

  const [room, setRoom] = useState<RoomId>("ads");
  const [focus, setFocus] = useState(-1); // -1 is the overview
  const [phase, setPhase] = useState<Phase>("intro");
  const [veil, setVeil] = useState(false);

  const cam = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const vel = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const tgt = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const view = useRef({ w: 1440, h: 900, P: 1200 });
  const roomRef = useRef<RoomId>("ads");
  const focusRef = useRef(-1);
  const busy = useRef(false);
  const drag = useRef<{ x: number; y: number; lx: number; moved: number; touch: boolean; vx: number; i: number } | null>(null);
  const reduce = useRef(false);
  const wake = useRef<() => void>(() => {});

  const [narrow, setNarrow] = useState(false);
  const pieces = list(room, narrow);
  const { R, theta, ys } = BUILT[narrow ? 1 : 0][room];

  const fit = useCallback((p: Piece) => {
    const { w, h, P } = view.current;
    const z = size(p);
    const across = NARROW ? 0.92 : 0.8;
    return P * Math.max(z.w / (w * across), z.h / (h * (NARROW ? 0.58 : 0.64)));
  }, []);

  // where the camera should stand for frame i of the current room (-1: the overview)
  const aim = useCallback(
    (i: number) => {
      const id = roomRef.current;
      const { R, theta, ys, total, tall } = wall(id);
      const { h, P, w } = view.current;
      const t = tgt.current;
      t.look = 0;
      t.pitch = 0;
      if (i < 0 && NARROW && runs(id)) {
        // phones, a wide wall: as tall as it fits, its first column at the left edge, running off to the right
        t.d = (P * tall) / (h * 0.6);
        t.phi = Math.min(0, -(total / 2 - ((w / 2 - 14) * t.d) / P) / R);
      } else if (i < 0) {
        // the whole wall on one screen
        t.phi = 0;
        t.d = NARROW
          ? Math.max((P * total) / (w * 0.92), (P * tall) / (h * 0.62))
          : Math.max((P * total) / (w * 0.86), (P * tall) / (h * 0.66));
      } else {
        t.phi = theta[i];
        t.d = fit(list(id)[i]);
      }
      // lift the frame clear of the tab bar: its centre sits at ~45% of the screen (a phone's short wall, at the middle)
      const lift = i < 0 && NARROW && !runs(id) ? 0 : 0.055;
      t.y = (i < 0 ? 0 : ys[i]) + (lift * h * t.d) / P;
      wake.current();
    },
    [fit],
  );

  const go = useCallback(
    (i: number) => {
      const n = Math.max(-1, Math.min(list(roomRef.current).length - 1, i));
      focusRef.current = n;
      setFocus(n);
      aim(n);
    },
    [aim],
  );

  // change rooms: a quick veil, a jump, then the camera walks up to the room's first frame
  const enter = useCallback(
    (id: RoomId, at?: number) => {
      const i = at ?? -1;
      if (busy.current) return;
      if (id === roomRef.current) return go(i);
      busy.current = true;
      setVeil(true);
      try {
        history.replaceState(null, "", id === "ads" ? "/" : `#${id}`);
      } catch {}
      setTimeout(
        () => {
          roomRef.current = id;
          setRoom(id);
          focusRef.current = i;
          setFocus(i);
          // start a short step back from where the room opens, so arriving reads as walking in
          aim(i);
          Object.assign(cam.current, { ...tgt.current, d: tgt.current.d + view.current.P * 0.45 });
          Object.assign(vel.current, { phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
          setVeil(false);
          busy.current = false;
        },
        reduce.current ? 0 : 300,
      );
    },
    [go, aim],
  );

  // one line under the frame in front: what it is, and one fact
  const line = focus >= 0 ? pieces[focus]?.say || (room === "ads" ? pieces[focus]?.name : "") || "" : "";

  // the ads wall draws itself on once, frame by frame, then stays still. It waits (up to 1.5 s) for the pictures, so
  // the drawing is seen, not spent on blank frames; the first ad is there from the first paint either way.
  const [draw, setDraw] = useState<"pre" | "drawing" | "done">("pre");
  useEffect(() => {
    if (draw === "done") return;
    if (room !== "ads" || matchMedia("(prefers-reduced-motion: reduce)").matches) return setDraw("done");
    if (draw === "drawing") {
      const t = setTimeout(() => setDraw("done"), 2600);
      return () => clearTimeout(t);
    }
    let live = true;
    const imgs = [...document.querySelectorAll<HTMLImageElement>(".rm-k-ad > img")];
    Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1500))]).then(
      () => live && setDraw("drawing"),
    );
    return () => {
      live = false;
    };
  }, [room, draw]);

  // the frame in front plays; on a wide screen the whole work wall plays at once
  useEffect(() => {
    const cur = focus >= 0 ? pieces[focus]?.id : null;
    const all = room === "work" && focus < 0 && !narrow && !reduce.current;
    Object.entries(vids.current).forEach(([id, v]) => {
      if (!v) return;
      if (id === cur || (all && v.isConnected)) {
        v.preload = "auto";
        if (id === cur) v.currentTime = 0;
        v.play().catch(() => {});
      } else v.pause();
    });
  }, [focus, pieces, room, narrow]);

  // the render loop: critically damped springs; it sleeps once everything settles
  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let running = false;

    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      view.current = { w, h, P: Math.max(820, Math.min(1500, h * 1.32)) };
      NARROW = w < 700;
      setNarrow(NARROW);
      if (stage.current) stage.current.style.perspective = `${view.current.P}px`;
      aim(focusRef.current);
    };

    const write = () => {
      const c = cam.current;
      const { R } = wall(roomRef.current);
      const r = R - c.d;
      const x = r * Math.sin(c.phi);
      const z = -r * Math.cos(c.phi);
      // room px per screen px, so selection lines and tags keep one screen size at any distance
      world.current?.style.setProperty("--px", Math.max(0.6, c.d / view.current.P).toFixed(2));
      if (world.current)
        world.current.style.transform = `translateZ(${view.current.P}px) rotateX(${-c.pitch}rad) rotateY(${c.phi + c.look}rad) translate3d(${-x}px, ${-c.y}px, ${-z}px)`;
    };

    const step = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      const c = cam.current;
      const v = vel.current;
      const t = tgt.current;
      const { R } = wall(roomRef.current);
      // the further the walk, the further the camera steps back to show the room on the way
      const away = Math.abs(t.phi - c.phi) * R;
      const goal: Cam = { ...t, d: t.d + Math.min(away * 0.42, view.current.P * 1.4) };
      let still = true;
      const k = 70;
      const damp = 2 * Math.sqrt(k);
      (Object.keys(c) as (keyof Cam)[]).forEach((key) => {
        if (reduce.current) {
          c[key] = goal[key];
          v[key] = 0;
          return;
        }
        v[key] += (-k * (c[key] - goal[key]) - damp * v[key]) * dt;
        c[key] += v[key] * dt;
        const eps = key === "d" || key === "y" ? 0.4 : 0.0004;
        if (Math.abs(c[key] - goal[key]) > eps || Math.abs(v[key]) > eps) still = false;
      });
      write();
      if (!still || drag.current) raf = requestAnimationFrame(step);
      else running = false;
    };

    wake.current = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    measure();
    const hash = HASH[location.hash.replace("#", "")];
    if (hash) {
      roomRef.current = hash;
      setRoom(hash);
    }
    // arrive a short step back from where the room opens, and settle in
    focusRef.current = -1;
    aim(focusRef.current);
    Object.assign(cam.current, { ...tgt.current, d: tgt.current.d + view.current.P * 0.45 });
    write();
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [aim]);

  const land = useCallback(() => {
    setPhase("room");
    go(-1);
  }, [go]);

  // the intro is only the room fading up while the camera settles
  useEffect(() => {
    if (phase !== "intro") return;
    const t = setTimeout(land, reduce.current ? 0 : 60);
    return () => clearTimeout(t);
  }, [phase, land]);

  const skip = useCallback(() => {
    if (phase === "intro") land();
  }, [phase, land]);

  // one step: on a wall it moves to the next wall; close to a frame it walks to the next frame, and off the end
  // of the wall it carries on to the next wall
  const walk = useCallback(
    (d: number) => {
      const id = roomRef.current;
      const k = ROOM_IDS.indexOf(id);
      const at = focusRef.current;
      const n = at + d;
      if (at < 0 || n > list(id).length - 1) {
        const next = ROOM_IDS[k + d];
        if (next) enter(next);
        return;
      }
      go(n);
    },
    [enter, go],
  );

  // the wheel and the keys take one step at a time
  useEffect(() => {
    let lock = 0;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (phase === "intro") return skip();
      const now = Date.now();
      if (now < lock) return;
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) < 24) return;
      lock = now + 620;
      const d = acc > 0 ? 1 : -1;
      acc = 0;
      walk(d);
    };
    const onKey = (e: KeyboardEvent) => {
      if (phase === "intro") return skip();
      if ((e.target as HTMLElement).closest?.("a,button") && (e.key === "Enter" || e.key === " ")) return;
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key);
      const prev = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key);
      if (next || prev) {
        e.preventDefault();
        walk(next ? 1 : -1);
      } else if (e.key === "Escape") go(-1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(list(roomRef.current).length - 1);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, go, walk, skip]);

  // pointer: a mouse drag looks around and springs back; a finger drags the wall along, 1:1
  const onDown = (e: React.PointerEvent) => {
    if (phase === "intro") return skip();
    if ((e.target as HTMLElement).closest("a,button")) return;
    // the frame under the press, read now: once the stage captures the pointer, the release lands on the stage
    const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    drag.current = { x: e.clientX, y: e.clientY, lx: e.clientX, moved: 0, touch: e.pointerType !== "mouse", vx: 0, i: hit ? Number(hit.dataset.i) : -1 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.lx;
    g.lx = e.clientX;
    g.vx = g.vx * 0.6 + dx * 0.4;
    g.moved = Math.max(g.moved, Math.abs(e.clientX - g.x) + Math.abs(e.clientY - g.y));
    if (g.moved < 6) return;
    // on a wall, an upward or downward swipe changes walls; only a wide wall drags along
    if (g.touch && focusRef.current < 0 && (!runs(roomRef.current) || Math.abs(e.clientY - g.y) > Math.abs(e.clientX - g.x))) return;
    const t = tgt.current;
    if (g.touch) {
      const perPx = cam.current.d / view.current.P / R; // radians of wall per screen pixel
      t.phi = Math.max(theta[0] - 0.05, Math.min(theta[theta.length - 1] + 0.05, t.phi - dx * perPx));
      cam.current.phi = t.phi;
      vel.current.phi = 0;
    } else {
      t.look = Math.max(-0.3, Math.min(0.3, (e.clientX - g.x) * -0.0016));
      t.pitch = Math.max(-0.18, Math.min(0.18, (e.clientY - g.y) * 0.0012));
    }
    wake.current();
  };
  const onUp = (e: React.PointerEvent) => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    if (g.moved < 6) {
      if (g.i >= 0) go(g.i);
      return;
    }
    if (g.touch && focusRef.current < 0) {
      const dy = e.clientY - g.y;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(e.clientX - g.x)) walk(dy < 0 ? 1 : -1);
      return;
    }
    if (g.touch) {
      const perPx = cam.current.d / view.current.P / R;
      const goal = tgt.current.phi - g.vx * perPx * 4;
      let best = 0;
      theta.forEach((th, i) => {
        if (Math.abs(th - goal) < Math.abs(theta[best] - goal)) best = i;
      });
      if (best === focusRef.current && Math.abs(e.clientX - g.x) > 50) best += e.clientX < g.x ? 1 : -1;
      go(best);
    } else aim(focusRef.current);
  };

  const cur = focus >= 0 ? pieces[focus] : null;
  // the selected frame, figma style: the one in front, or on the ads wall the first ad
  const sel = focus >= 0 ? focus : room === "ads" ? 0 : -1;

  return (
    <div
      className={`rm rm-${phase}${focus >= 0 ? " rm-focused" : ""}${veil ? " rm-veiled" : ""}${narrow ? " rm-narrow" : ""}${room === "ads" && draw !== "done" ? ` rm-${draw}` : ""}`}
    >
      <div
        ref={stage}
        className="rm-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => (drag.current = null)}
      >
        <div ref={world} className="rm-world">
          {pieces.map((p, i) => (
            <div
              key={p.id}
              data-i={i}
              className={`rm-slot${i === focus ? " on" : ""}${i === sel ? " sel" : ""}`}
              style={{
                ["--i" as string]: i,
                width: size(p).w,
                height: size(p).h,
                marginLeft: -size(p).w / 2,
                marginTop: -size(p).h / 2,
                transform: `translate3d(${R * Math.sin(theta[i])}px, ${ys[i]}px, ${-R * Math.cos(theta[i])}px) rotateY(${-theta[i]}rad) translateZ(${(p.z ?? 0) + (i === sel ? 2 : 0)}px)`,
              }}
              role="group"
              aria-label={p.name}
            >
              {p.kind !== "ad" && pieces[i - 1]?.name !== p.name ? (
                <span className="rm-label">
                  {p.logo ? <img src={p.logo} alt="" /> : null}
                  {p.name}
                </span>
              ) : null}
              <div className={`rm-frame rm-k-${p.kind}`}>
                <Frame p={p} vids={vids} />
              </div>
              <i className="rm-sel" aria-hidden="true">
                <b />
                <b />
                <b />
                <b />
                {p.kind === "ad" ? <em>{p.name}</em> : null}
              </i>
              {i === sel ? (
                <span className="rm-cur" aria-hidden="true">
                  <svg viewBox="0 0 12 14" width="12" height="14">
                    <path d="M1 1l10 6.2-4.6.9L4 12.6z" />
                  </svg>
                  <span>jawad</span>
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <h1 className="rm-brand">
        <a href="/">jawad jalal</a> <span>design engineer<span> for ads, sites and agent apps</span></span>
      </h1>

      <div className="rm-dock">
        <p className="rm-say" aria-live="polite">
          {line}
          {cur?.quote ? (
            <span className="rm-quote">
              {" "}
              &ldquo;{cur.quote.text}&rdquo;, {cur.quote.by}.
            </span>
          ) : null}
          {cur?.link && cur.kind !== "memoji" ? (
            <>
              {" "}
              <a href={cur.link.href} target={cur.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
                {cur.link.label}&nbsp;↗
              </a>
            </>
          ) : null}
          {focus < 0 && phase === "room" && NEXT[room] ? (
            <button type="button" className="rm-skip" onClick={() => enter(NEXT[room]!)}>
              {narrow ? `swipe up for ${SAY[NEXT[room]!]}` : `scroll for ${SAY[NEXT[room]!]} ↓`}
            </button>
          ) : null}
        </p>

        <nav className="rm-tabs" aria-label="rooms">
          {ROOM_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={id === room ? "on" : ""}
              aria-current={id === room ? "page" : undefined}
              onClick={() => enter(id)}
            >
              {id}
            </button>
          ))}
          <a className="rm-cta" href={BOOK}>
            book a call
          </a>
        </nav>
      </div>

      <div className="rm-veil" aria-hidden="true" />

      <noscript>
        <ul className="rm-plain">
          {ROOM_IDS.flatMap((id) => ROOMS[id]).map((p) => (
            <li key={p.id}>
              {p.name}
              {p.say ? `: ${p.say}` : ""}
            </li>
          ))}
        </ul>
      </noscript>
    </div>
  );
}

function Frame({ p, vids }: { p: Piece; vids: React.MutableRefObject<Record<string, HTMLVideoElement | null>> }) {
  switch (p.kind) {
    case "video":
      return (
        <video
          ref={(el) => {
            vids.current[p.id] = el;
          }}
          muted
          loop
          playsInline
          preload="none"
          poster={p.poster}
          aria-label={p.name}
        >
          <source src={`${p.src}.webm`} type="video/webm" />
          <source src={`${p.src}.mp4`} type="video/mp4" />
        </video>
      );
    case "ad":
      return <img src={p.src} alt={`${p.name} ad`} draggable={false} />;
    case "image":
      return <img src={p.src} alt={p.say} draggable={false} className={p.fit === "top" ? "top" : undefined} />;
    case "memoji":
      return (
        <div className="rm-me">
          <img src={p.src} alt="jawad jalal's memoji" draggable={false} />
          <h2>jawad jalal</h2>
          <p>i design agent apps, then build them in react. london.</p>
          <p className="was">before: menufit, 1.5M users, and okara.</p>
          <div>
            <a href={`mailto:${IDENTITY.email}`}>email</a>
            <a href="https://x.com/jawadjalal" target="_blank" rel="noopener">
              x
            </a>
            <a href="/jawad-jalal-cv.pdf">cv</a>
          </div>
        </div>
      );
    case "phones":
      return (
        <div className="rm-phones">
          {p.screens!.map((s) => (
            <img key={s} src={s} alt="" draggable={false} />
          ))}
        </div>
      );
    case "price": {
      const q = p.price!;
      return (
        <div className={`rm-price${q.plan === "seat" ? " hero" : ""}`}>
          <img className="shot" src={q.shot} alt="" draggable={false} />
          <div>
            <p className="big">{q.big}</p>
            <p className="per">{q.per}</p>
            <a className="rm-btn" href={`/cal?plan=${q.plan}`}>
              {q.cta}
            </a>
          </div>
        </div>
      );
    }
    default:
      return null;
  }
}
