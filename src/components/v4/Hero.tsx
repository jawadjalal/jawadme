"use client";

import { useRef } from "react";
import { Ask } from "./Ask";
import { send, startDrag } from "./drag";
import { HERO_CARDS, LINKS, PIECES } from "./work";

// The first screen is soft trash, turned into the contact form: four pieces of
// the work rest above the ask, and the ask's edge is the membrane that takes
// them. The visitor's first gesture can be dragging the work into it.

const cards = HERO_CARDS.map((id) => PIECES.find((p) => p.id === id)!).filter(Boolean);

export function Hero({ variant = "a" }: { variant?: "a" | "b" }) {
  return (
    <header className={`hero hero-${variant}`}>
      <div className="bar">
        <a className="me" href="/" aria-label="jawad jalal, home">
          <img src="/design/jawad-face-96.webp" alt="" width={36} height={36} />
          <span>jawad jalal</span>
        </a>
        <nav aria-label="elsewhere">
          <a href={LINKS.x} target="_blank" rel="noreferrer">x</a>
          <a href={LINKS.github} target="_blank" rel="noreferrer">github</a>
          <a href={LINKS.cv} target="_blank" rel="noreferrer">cv</a>
          <a href={LINKS.cal} target="_blank" rel="noreferrer">book 15 minutes</a>
        </nav>
      </div>
      <h1 className="line">
        i&apos;m jawad, i&apos;m fifteen. i&nbsp;design things, build them, and get them&nbsp;seen.
      </h1>
      <div className="desk">
        <ul className="cards" aria-label="some of the work">
          {cards.map((p, i) => (
            <Card key={p.id} id={p.id} i={i} />
          ))}
        </ul>
        <Ask />
        <p className="desk-hint">
          drag a piece into the box, or just type. <span className="tap">tap a piece to add it.</span>
        </p>
      </div>
    </header>
  );
}

function Card({ id, i }: { id: string; i: number }) {
  const p = PIECES.find((x) => x.id === id)!;
  const el = useRef<HTMLLIElement>(null);
  const tap = () => send(p, el.current?.getBoundingClientRect() ?? null, { x: 0, y: 0 });
  return (
    <li
      ref={el}
      className="card"
      style={{ "--i": i } as React.CSSProperties}
      onPointerDown={(e) => startDrag(e, p, el.current, { touch: true, onTap: tap })}
    >
      <img
        src={p.thumb}
        srcSet={`${p.thumb.replace(".webp", "-400.webp")} 400w, ${p.thumb} 640w`}
        sizes="(max-width: 899px) 50vw, 30vw"
        alt=""
        width={640}
        height={400}
        fetchPriority={i === 0 ? "high" : "auto"}
        draggable={false}
      />
      <button
        type="button"
        onClick={(e) => {
          // Keyboard and screen readers: the button sends the piece in.
          if (e.detail === 0) tap();
        }}
      >
        {p.title}
      </button>
    </li>
  );
}
