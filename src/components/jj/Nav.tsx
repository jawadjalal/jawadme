"use client";

// A floating bar, after witharc.co: his face and name on the left, three links, one solid button. On a phone the links
// fold into a sheet.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Book } from "./Book";

const LINKS = [
  ["Work", "/work"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

export function Nav() {
  const [sheet, setSheet] = useState(false);
  const path = usePathname();
  const opener = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!sheet) return;
    const back = opener.current;
    first.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    addEventListener("keydown", k);
    return () => {
      removeEventListener("keydown", k);
      back?.focus({ preventScroll: true });
    };
  }, [sheet]);
  const here = (h: string) => (path === h || path?.startsWith(h + "/") ? ("page" as const) : undefined);
  return (
    <>
      <header className="bar-nav">
        <Link href="/" className="name" aria-label="Jawad Jalal, home">
          <img src="/design/jawad-ink-simple.webp" alt="" width={32} height={32} />
          Jawad Jalal
        </Link>
        <nav className="links" aria-label="Site">
          {LINKS.map(([l, h]) => <Link key={h} href={h} aria-current={here(h)}>{l}</Link>)}
        </nav>
        <Book src="nav" className="btn pri sm" />
        <button type="button" className="menu-btn" ref={opener} onClick={() => setSheet(true)} aria-expanded={sheet}>Menu</button>
      </header>
      {sheet ? (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <nav aria-label="Menu">
            {LINKS.map(([l, h], i) => <Link key={h} ref={i ? undefined : first} href={h} aria-current={here(h)} onClick={() => setSheet(false)}>{l}</Link>)}
            <button type="button" className="btn sec" onClick={() => setSheet(false)}>Close</button>
          </nav>
        </div>
      ) : null}
    </>
  );
}
