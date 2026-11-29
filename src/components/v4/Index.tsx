"use client";

import { useEffect, useState } from "react";
import { PIECES } from "./work";

// The column's index of the wall: every piece and its result in one line, the
// one in view set in ink. It is the page's map and its proof at once.

const SHORT: Record<string, string> = {
  composer: "23.9k views",
  menufit: "1.5m users",
  okara: "won the internship",
  "soft-trash": "live, try it",
  "captain-shaders": "live, try it",
};

export function Index() {
  const [on, setOn] = useState(PIECES[0].id);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-piece]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) if (en.isIntersecting) setOn(en.target.getAttribute("data-piece") ?? "");
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav className="index" aria-label="work">
      <ol>
        {PIECES.map((p) => (
          <li key={p.id} className={p.id === on ? "on" : ""}>
            <a
              href={`#${p.id}`}
              aria-current={p.id === on ? "true" : undefined}
              onClick={(e) => {
                const el = document.getElementById(p.id);
                if (!el) return;
                e.preventDefault();
                const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
                el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
                history.replaceState(null, "", `#${p.id}`);
              }}
            >
              <span>{p.title}</span>
              {SHORT[p.id] ? <em>{SHORT[p.id]}</em> : null}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
