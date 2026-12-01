"use client";

// The home page: curved rooms of frames you walk along, the way alimdesigner.com walks its hall. Scroll or the
// arrow keys step frame to frame, a click looks closer, a drag looks around, Esc steps back. A small card says
// so once. The frame in front gets a short inspector; the tab bar moves between rooms and books a call.
// CSS 3D, not WebGL, so type and video stay sharp and nothing renders while nothing moves.

import { useCallback, useEffect, useRef, useState } from "react";
import { FRAME_H, ROOMS, ROOM_IDS, type Piece, type RoomId } from "@/content/room";
import { BOOK } from "@/content/file";
import { IDENTITY } from "@/lib/profile";

const GAP = 160; // room px between frames along the wall
const SPAN = (120 * Math.PI) / 180; // the widest a short wall bends
const RING = (300 * Math.PI) / 180; // the work and ads walls nearly close into a rotunda
const ROTUNDA: RoomId[] = ["work", "ads"];
// each rotunda's entrance: this far round the curve before the first frame (room px), this far off the wall,
// turned this much along it. Solved by projecting every frame at 1440 x 900: the first frame whole on the left
// at about half the screen's height, the next ones receding round the curve.
const ENTRY: Partial<Record<RoomId, { arc: number; off: number; look: number }>> = {
  work: { arc: 2400, off: 250, look: 2.25 },
  ads: { arc: 2100, off: 350, look: 2.1 },
};
const R_MIN = 4200; // short walls keep a gentle curve

// phones get their own frame sizes, so text frames stay readable
let NARROW = false;
const size = (p: Piece, narrow = NARROW) => ({
  w: (narrow && p.n?.w) || p.w,
  h: (narrow ? (p.n?.h ?? p.h) : p.h) ?? FRAME_H,
});

type Cam = { phi: number; d: number; y: number; pitch: number; look: number };
type Phase = "intro" | "room";

function bend(pieces: Piece[], ring: boolean, narrow: boolean) {
  const ws = pieces.map((p) => size(p, narrow).w);
  const gaps = pieces.map((p, i) => (i ? GAP + (p.gap ?? 0) : 0));
  const total = ws.reduce((s, w) => s + w, 0) + gaps.reduce((s, g) => s + g, 0);
  const R = ring ? total / RING : Math.max(R_MIN, total / SPAN);
  let s = -total / 2;
  const theta = ws.map((w, i) => {
    s += gaps[i];
    const c = s + w / 2;
    s += w;
    return c / R;
  });
  return { R, theta, total };
}
type Wall = ReturnType<typeof bend>;
const BUILT = [false, true].map(
  (narrow) => Object.fromEntries(ROOM_IDS.map((id) => [id, bend(ROOMS[id], ROTUNDA.includes(id), narrow)])) as Record<RoomId, Wall>,
);
const wall = (id: RoomId) => BUILT[NARROW ? 1 : 0][id];
// wide screens open about and pricing on the whole row, and work and ads on their rotunda; phones open on a frame
const first = (id: RoomId) => (!NARROW && ROOMS[id].length > 1 ? -1 : 0);

export function Room() {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const vids = useRef<Record<string, HTMLVideoElement | null>>({});

  const [room, setRoom] = useState<RoomId>("work");
  const [focus, setFocus] = useState(-1); // -1 is the overview
  const [phase, setPhase] = useState<Phase>("intro");
  const [veil, setVeil] = useState(false);

  const cam = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const vel = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const tgt = useRef<Cam>({ phi: 0, d: 0, y: 0, pitch: 0, look: 0 });
  const view = useRef({ w: 1440, h: 900, P: 1200 });
  const roomRef = useRef<RoomId>("work");
  const focusRef = useRef(-1);
  const busy = useRef(false);
  const drag = useRef<{ x: number; y: number; lx: number; moved: number; touch: boolean; vx: number } | null>(null);
  const reduce = useRef(false);
  const wake = useRef<() => void>(() => {});

  const pieces = ROOMS[room];
  const [narrow, setNarrow] = useState(false);
  const { R, theta } = BUILT[narrow ? 1 : 0][room];

  const fit = useCallback((p: Piece) => {
    const { w, h, P } = view.current;
    const z = size(p);
    // on wide screens a frame with facts leaves the top-right corner to its inspector
    const across = NARROW ? 0.92 : p.facts?.length ? 0.6 : 0.8;
    return P * Math.max(z.w / (w * across), z.h / (h * (NARROW ? 0.58 : 0.64)));
  }, []);

  // where the camera should stand for frame i of the current room (-1: the overview)
  const aim = useCallback(
    (i: number) => {
      const id = roomRef.current;
      const { R, theta, total } = wall(id);
      const list = ROOMS[id];
      const { h, P, w } = view.current;
      const t = tgt.current;
      t.look = 0;
      const e = ENTRY[id];
      if (i < 0 && e) {
        // the entrance: just before the first frame, turned along the wall, so the work recedes round the curve
        t.phi = theta[0] - e.arc / R;
        t.d = e.off;
        t.look = e.look;
        t.pitch = 0;
      } else if (i < 0) {
        t.phi = 0;
        t.d = Math.min(R * 0.8, (P * total) / (w * 0.88));
        t.pitch = 0;
      } else {
        t.phi = theta[i];
        t.d = fit(list[i]);
        t.pitch = 0;
      }
      // lift the frame clear of the tab bar: its centre sits at ~45% of the screen
      t.y = (0.055 * h * t.d) / P;
      wake.current();
    },
    [fit],
  );

  const go = useCallback(
    (i: number) => {
      const n = Math.max(-1, Math.min(ROOMS[roomRef.current].length - 1, i));
      focusRef.current = n;
      setFocus(n);
      aim(n);
    },
    [aim],
  );

  // change rooms: a quick veil, a jump, then the camera walks up to the room's first frame
  const enter = useCallback(
    (id: RoomId, at?: number) => {
      const i = at ?? first(id);
      if (busy.current) return;
      if (id === roomRef.current) return go(i ?? first(id));
      busy.current = true;
      setVeil(true);
      try {
        history.replaceState(null, "", id === "work" ? "/" : `#${id}`);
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
  const line =
    focus >= 0
      ? (pieces[focus]?.say ?? "")
      : room === "work"
        ? "scroll or drag to walk the room. click a frame to look closer."
        : room === "ads"
          ? "36 of my ads. scroll or drag to walk the room."
          : room === "contact"
            ? "book 15 minutes with me."
            : `${room}. scroll, or pick a frame.`;

  // the how-this-works card shows once per visitor
  const [how, setHow] = useState(false);
  useEffect(() => {
    try {
      setHow(localStorage.getItem("rm-how") !== "1");
    } catch {
      setHow(true);
    }
  }, []);
  const gotIt = () => {
    setHow(false);
    try {
      localStorage.setItem("rm-how", "1");
    } catch {}
  };

  // only the frame in front plays
  useEffect(() => {
    const cur = focus >= 0 ? pieces[focus]?.id : null;
    Object.entries(vids.current).forEach(([id, v]) => {
      if (!v) return;
      if (id === cur) {
        v.preload = "auto";
        v.currentTime = 0;
        v.play().catch(() => {});
      } else v.pause();
    });
  }, [focus, pieces]);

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
    const hash = location.hash.replace("#", "") as RoomId;
    if (ROOM_IDS.includes(hash) && hash !== "work") {
      roomRef.current = hash;
      setRoom(hash);
    }
    // arrive a short step back from where the room opens, and settle in
    focusRef.current = first(roomRef.current);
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
    go(first(roomRef.current));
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

  // wheel and keys walk one frame at a time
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
      go(focusRef.current + d);
    };
    const onKey = (e: KeyboardEvent) => {
      if (phase === "intro") return skip();
      if ((e.target as HTMLElement).closest?.("a,button") && (e.key === "Enter" || e.key === " ")) return;
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key);
      const prev = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key);
      if (next || prev) {
        e.preventDefault();
        go(focusRef.current + (next ? 1 : -1));
      } else if (e.key === "Escape") go(-1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(ROOMS[roomRef.current].length - 1);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, go, skip]);

  // pointer: a mouse drag looks around and springs back; a finger drags the wall along, 1:1
  const onDown = (e: React.PointerEvent) => {
    if (phase === "intro") return skip();
    if ((e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY, lx: e.clientX, moved: 0, touch: e.pointerType !== "mouse", vx: 0 };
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
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
      if (el) go(Number(el.dataset.i));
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

  return (
    <div className={`rm rm-${phase}${focus >= 0 ? " rm-focused" : ""}${veil ? " rm-veiled" : ""}${narrow ? " rm-narrow" : ""}`}>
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
              className={`rm-slot${i === focus ? " on" : ""}`}
              style={{
                width: size(p, narrow).w,
                height: size(p, narrow).h,
                marginLeft: -size(p, narrow).w / 2,
                marginTop: -size(p, narrow).h / 2,
                transform: `translate3d(${R * Math.sin(theta[i])}px, 0, ${-R * Math.cos(theta[i])}px) rotateY(${-theta[i]}rad)`,
              }}
              role="group"
              aria-label={p.name}
            >
              {pieces[i - 1]?.name !== p.name ? (
                <span className="rm-label">
                  {p.logo ? <img src={p.logo} alt="" /> : null}
                  {p.name}
                </span>
              ) : null}
              <div className={`rm-frame rm-k-${p.kind}`}>
                <Frame p={p} vids={vids} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <a className="rm-brand" href="/" aria-label="jawad jalal, home">
        jawad jalal <span>/ {room}</span>
      </a>

      <div className="rm-dock">
        <p className="rm-say" aria-live="polite">
          {line}
          {cur?.quote ? (
            <span className="rm-quote">
              {" "}
              &ldquo;{cur.quote.text}&rdquo;, {cur.quote.by}.
            </span>
          ) : null}
          {cur?.link && (narrow || !cur.facts?.length) ? (
            <>
              {" "}
              <a href={cur.link.href} target={cur.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
                {cur.link.label}&nbsp;↗
              </a>
            </>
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

      {/* the frame in front, in a few facts */}
      {cur?.facts?.length ? (
        <aside className="rm-insp" key={cur.id} aria-label={`${cur.name}, details`}>
          <header>
            {cur.logo ? <img src={cur.logo} alt="" width={16} height={16} /> : null}
            <b>{cur.name}</b>
          </header>
          <dl>
            {cur.facts.slice(0, 4).map((x) => (
              <div key={x.k}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
          </dl>
          {cur.link ? (
            <a href={cur.link.href} target={cur.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
              {cur.link.label} ↗
            </a>
          ) : null}
        </aside>
      ) : null}

      {how && phase === "room" ? (
        <aside className="rm-how" aria-label="how this works">
          <p className="rm-how-h">how this works</p>
          {narrow ? (
            <ul>
              <li>
                <b>swipe</b> to walk from frame to frame
              </li>
              <li>
                <b>tap</b> a frame to look closer
              </li>
              <li>
                <b>tabs</b> below for about and pricing
              </li>
            </ul>
          ) : (
            <ul>
              <li>
                <b>scroll</b> or <b>← →</b> to walk from frame to frame
              </li>
              <li>
                <b>click</b> a frame to look closer
              </li>
              <li>
                <b>drag</b> to look around, <b>esc</b> to step back
              </li>
            </ul>
          )}
          <button type="button" onClick={gotIt}>
            got it
          </button>
        </aside>
      ) : null}

      <div className="rm-veil" aria-hidden="true" />

      <noscript>
        <ul className="rm-plain">
          {ROOM_IDS.flatMap((id) => ROOMS[id]).map((p) => (
            <li key={p.id}>{p.say}</li>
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
      return <img src={p.src} alt={p.say} draggable={false} loading="lazy" />;
    case "image":
      return <img src={p.src} alt={p.say} draggable={false} className={p.fit === "top" ? "top" : undefined} />;
    case "memoji":
      return (
        <>
          <img src={p.src} alt="jawad jalal's memoji" draggable={false} />
          <p className="rm-name">
            jawad jalal
            <span>design engineer, london</span>
          </p>
        </>
      );
    case "phones":
      return (
        <div className="rm-phones">
          {p.screens!.map((s) => (
            <img key={s} src={s} alt="" draggable={false} />
          ))}
        </div>
      );
    case "about":
      return (
        <div className="rm-text">
          <h2>i design interfaces for agent apps, then build them in react.</h2>
          <p>
            i run ignura, a design studio, and i&rsquo;m building ignaru, a design tool. my open-source components, the
            composer, captain sidebar and transcript, live in uimaxxer.
          </p>
          <span>london</span>
        </div>
      );
    case "numbers":
      return (
        <dl className="rm-numbers">
          <div>
            <dt>1.5M</dt>
            <dd>people use menufit, where i was product designer</dd>
          </div>
          <div>
            <dt>23.9k</dt>
            <dd>views on my composer post on x</dd>
          </div>
        </dl>
      );
    case "roles":
      return (
        <ol className="rm-roles">
          <li>
            <b>
              <img src="/logos/ignura.png" alt="" />
              ignura
            </b>
            <span>founder, a design studio</span>
            <i>2026 to now</i>
          </li>
          <li>
            <b>
              <img src="/logos/menufit.png" alt="" />
              menufit
            </b>
            <span>product designer</span>
            <i>2026</i>
          </li>
          <li>
            <b>
              <img src="/logos/okara.png" alt="" />
              okara
            </b>
            <span>product development intern</span>
            <i>2026</i>
          </li>
        </ol>
      );
    case "price": {
      const q = p.price!;
      return (
        <div className="rm-price">
          <h3>{q.name}</h3>
          <p className="big">
            {q.big} <span>{q.per}</span>
          </p>
          <ul>
            {q.inc.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <a className="rm-btn" href={`/cal?plan=${q.plan}`}>
            {q.cta}
          </a>
        </div>
      );
    }
    default:
      return (
        <div className="rm-contact">
          <h2>book 15 minutes with me.</h2>
          <p>for a role on your team, or work on your product.</p>
          <div>
            <a className="rm-btn" href="/cal">
              book a call
            </a>
            <a href={`mailto:${IDENTITY.email}`}>{IDENTITY.email}</a>
            <a href="https://x.com/jawadjalal" target="_blank" rel="noopener">
              x.com/jawadjalal
            </a>
          </div>
        </div>
      );
  }
}
