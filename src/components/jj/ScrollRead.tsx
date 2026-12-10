"use client";

// The r5 scroll read: each word starts faint and turns full ink as the section scrolls through the viewport.

import { useEffect, useRef } from "react";

export function ScrollRead({ paragraphs }: { paragraphs: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const words = [...root.current!.querySelectorAll<HTMLElement>(".w")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => w.classList.add("on"));
      return;
    }
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = root.current!.getBoundingClientRect();
      const p = (innerHeight * 0.85 - r.top) / Math.max(1, r.height + innerHeight * 0.3);
      const n = Math.max(0, Math.min(1, p)) * words.length;
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    };
    const f = () => { raf ||= requestAnimationFrame(run); };
    run();
    addEventListener("scroll", f, { passive: true });
    addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", f);
      removeEventListener("resize", f);
    };
  }, []);
  return (
    <div className="statement" ref={root}>
      {paragraphs.map((p, i) => (
        <p key={i}>
          {p.split(" ").map((w, j) => (
            <span key={j}>
              <span className="w">{w}</span>{" "}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
