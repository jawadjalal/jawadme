"use client";

// The desktop under everything: a right click on it opens a menu, like the real one.

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { at, get, open, set, view } from "./store";

const W = 214, H = 172;

export function Ground({ night, tidy }: { night: boolean; tidy: () => void }) {
  const [p, setP] = useState<{ x: number; y: number } | null>(null), box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!p) return;
    box.current?.querySelector("button")?.focus({ preventScroll: true });
    const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setP(null); };
    addEventListener("pointerdown", out); addEventListener("blur", out);
    return () => { removeEventListener("pointerdown", out); removeEventListener("blur", out); };
  }, [p]);
  const items: ([string, () => void] | null)[] = [
    ["Draw on the Desktop", () => set({ pen: true })],
    [night ? "Turn the Sun On" : "Turn the Sun Off", () => set({ theme: night ? "day" : "night" })],
    ["Tidy Up", tidy],
    ["Show All Windows", () => get().wins.some((w) => !w.min && w.app !== "alert") && set({ mission: true })],
    null,
    ["Book a Call…", () => { track("book_open", { src: "desktop" }); open("calendar"); }],
  ];
  const keys = (e: React.KeyboardEvent) => {
    const list = [...(box.current?.querySelectorAll("button") ?? [])], i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") { e.stopPropagation(); setP(null); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length].focus(); }
  };
  return (
    <>
      <div className="ground" onContextMenu={(e) => { e.preventDefault(); const q = at(e), v = view(); setP({ x: Math.min(q.x, v.w - W - 10), y: Math.min(q.y, v.h - H - 10) }); }} />
      {p ? (
        <ul ref={box} role="menu" aria-label="Desktop" className="menu panel right" style={{ left: p.x, top: p.y }} onKeyDown={keys} onContextMenu={(e) => e.preventDefault()}>
          {items.map((it, i) => it ? <li key={i} role="none"><button role="menuitem" tabIndex={-1} onPointerEnter={(e) => e.currentTarget.focus({ preventScroll: true })} onClick={() => { setP(null); it[1](); }}><span className="tick" />{it[0]}</button></li> : <li key={i} role="separator" />)}
        </ul>
      ) : null}
    </>
  );
}
