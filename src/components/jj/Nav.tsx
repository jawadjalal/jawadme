"use client";

// A floating bar, after witharc.co: the name on the left, three links, one solid button. It is paper with a 1px ink
// line, so it reads on the black first screen and on white alike. On a phone the links fold into a sheet.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Book } from "./Book";

const LINKS = [
  ["Work", "/work"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

export function Nav() {
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    if (!sheet) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [sheet]);
  return (
    <>
      <header className="bar-nav">
        <Link href="/" className="name" aria-label="Jawad Jalal, home">Jawad Jalal</Link>
        <nav className="links" aria-label="Site">
          {LINKS.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}
        </nav>
        <Book src="nav" className="btn pri sm" />
        <button type="button" className="menu-btn" onClick={() => setSheet(true)} aria-expanded={sheet}>Menu</button>
      </header>
      {sheet ? (
        <div className="sheet" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <nav aria-label="Menu">
            {LINKS.map(([l, h]) => <Link key={h} href={h} onClick={() => setSheet(false)}>{l}</Link>)}
            <Book src="menu" onGo={() => setSheet(false)} className="btn pri" />
          </nav>
        </div>
      ) : null}
    </>
  );
}
