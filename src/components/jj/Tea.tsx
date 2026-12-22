"use client";

// How the call goes, told by a mug of tea: each part of it drinks the mug down. It plays once when you reach it, and
// pointing at a part takes you there.

import { useEffect, useRef, useState } from "react";
import { TEA } from "@/content/jj";
import { Book } from "./Book";

const TOP = 132, FOOT = 392;

export function Tea() {
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLElement>(null), held = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        id = window.setInterval(() => {
          if (held.current) return clearInterval(id);
          setAt((x) => {
            if (x >= TEA.length - 1) clearInterval(id);
            return Math.min(TEA.length - 1, x + 1);
          });
        }, 2400);
      },
      { threshold: 0.5 },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, []);

  const pick = (i: number) => {
    held.current = true;
    setAt(i);
  };
  const drop = ((FOOT - TOP) * TEA[at].min) / 15;
  return (
    <section className="tea" ref={ref} aria-labelledby="tea">
      <svg viewBox="0 0 480 440" fill="none" stroke="#121212" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <defs>
          <clipPath id="mug"><path d="M69 106V356Q69 400 113 400H307Q351 400 351 356V106Z" /></clipPath>
          <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V9" stroke="#121212" strokeWidth="2.4" /></pattern>
        </defs>
        <g className="steam" style={{ opacity: 1 - TEA[at].min / 12 }}>
          <path d="M160 72C140 52 180 40 160 14" />
          <path d="M210 62C190 42 230 30 210 4" />
          <path d="M260 72C240 52 280 40 260 14" />
        </g>
        <path d="M349 168C452 150 452 318 349 312" strokeWidth="34" />
        <path d="M349 168C452 150 452 318 349 312" stroke="#fff" strokeWidth="24" />
        <path d="M66 400H372L404 412H98Z" fill="url(#hatch)" stroke="none" />
        <path d="M68 106V356Q68 401 113 401H307Q352 401 352 356V106" fill="#fff" />
        <g clipPath="url(#mug)">
          <g className="level" style={{ transform: `translateY(${drop}px)` }}>
            <rect x="60" y={TOP} width="300" height="320" fill="#121212" stroke="none" />
            <ellipse cx="210" cy={TOP} rx="141" ry="22" fill="#fff" />
            <ellipse cx="210" cy={TOP} rx="141" ry="22" fill="url(#hatch)" />
          </g>
          <path d="M326 122V400H351V106Z" fill="url(#hatch)" stroke="none" />
          <path d="M96 160V330M96 348V356" stroke="#fff" strokeWidth="6" />
        </g>
        <ellipse cx="210" cy="106" rx="142" ry="24" />
        <path d="M250 146C252 128 272 118 274 132C277 156 268 180 272 206" strokeWidth="3.5" />
        <g transform="rotate(5 272 206)">
          <rect x="246" y="206" width="52" height="60" rx="4" fill="#fff" strokeWidth="4" />
          <text x="272" y="246" textAnchor="middle" className="hand" fill="#121212" stroke="none" fontSize="30">15</text>
        </g>
      </svg>
      <div>
        <h2 id="tea">It takes one cup of tea.</h2>
        <ol>
          {TEA.map((t, i) => (
            <li key={t.min}>
              <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}>
                <span className="min">{t.min} min</span>
                <span>{t.line}</span>
              </button>
            </li>
          ))}
        </ol>
        <Book src="tea" className="btn pri" />
      </div>
    </section>
  );
}
