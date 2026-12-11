"use client";

// The tag links bottom-left (they fade in once the hero is behind) and the mobile Menu sheet.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Book } from "./Book";
import { IDENTITY } from "@/lib/profile";

function Links({ onGo }: { onGo?: () => void }) {
  return (
    <>
      <a href="https://hypjam.com" target="_blank" rel="noopener noreferrer" onClick={onGo}>hypJam ↗</a>
      <Link href="/work" onClick={onGo}>Work</Link>
      <Link href="/ambitious" onClick={onGo}>Ambitious?</Link>
      <Book src="nav" onGo={onGo} />
      <span className="gap" />
      <a href={"mailto:" + IDENTITY.email} onClick={onGo}>Email</a>
    </>
  );
}

export function Nav() {
  const [on, setOn] = useState(false);
  const [bar, setBar] = useState(false);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const f = () => {
      const foot = document.querySelector(".foot")?.getBoundingClientRect().top ?? Infinity;
      const wall = document.querySelector(".wall")?.getBoundingClientRect();
      const overWall = wall ? wall.top < innerHeight && wall.bottom > 0 : false;
      setOn(scrollY > Math.min(innerHeight * 0.5, 420) && foot > innerHeight - 200 && !overWall);
      setBar(scrollY > 40);
      const night = document.querySelector(".night")?.getBoundingClientRect().top ?? Infinity;
      document.querySelector(".jj")?.classList.toggle("dark-top", night < 40);
    };
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!sheet) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [sheet]);
  return (
    <>
      <div className={"nbar" + (bar ? " on" : "")} aria-hidden="true" />
      <nav className={"tags" + (on ? " on" : "")} aria-label="Site">
        <Links />
      </nav>
      <button type="button" className="menu-btn" onClick={() => setSheet(true)} aria-expanded={sheet}>
        Menu
      </button>
      {sheet ? (
        <div className="sheet" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <nav aria-label="Menu">
            <Links onGo={() => setSheet(false)} />
          </nav>
        </div>
      ) : null}
    </>
  );
}
