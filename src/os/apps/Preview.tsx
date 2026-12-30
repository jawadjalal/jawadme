"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { FILES, fileById, POWERLESS, sentence } from "../content";
import { Logo } from "../Logo";
import { get, set } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

export function Preview({ win }: AppProps) {
  const [big, setBig] = useState(false);
  const f = fileById(win.arg), old = f ? undefined : win.pic;
  const pile = FILES.filter((x) => x.folder === f?.folder), i = f ? pile.indexOf(f) : -1;
  const step = (d: number) => { const n = pile[(i + d + pile.length) % pile.length]; setBig(false); set({ wins: get().wins.map((w) => (w.id === win.id ? { ...w, arg: n.id, title: n.name } : w)) }); };
  // at its real size it starts in the middle, and moves with the pointer
  const mat = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const m = mat.current; if (big && m) m.scrollTo((m.scrollWidth - m.clientWidth) / 2, (m.scrollHeight - m.clientHeight) / 2); }, [big]);
  const pan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!big || e.button !== 0 || e.pointerType === "touch") return;
    const m = e.currentTarget, x = e.clientX + m.scrollLeft, y = e.clientY + m.scrollTop, go = (q: PointerEvent) => m.scrollTo(x - q.clientX, y - q.clientY), up = () => { m.removeEventListener("pointermove", go); m.removeEventListener("pointerup", up); m.removeEventListener("pointercancel", up); };
    m.setPointerCapture(e.pointerId);
    m.addEventListener("pointermove", go); m.addEventListener("pointerup", up); m.addEventListener("pointercancel", up);
  };
  const p = f ?? (old ? { ...old, name: sentence(old.name), line: sentence(old.line), by: "" } : null);
  if (!p) return null;
  return (
    <div className="col preview" data-keys tabIndex={-1} onKeyDown={(e) => { if (i < 0) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
      <Bar title={p.name} right={<>
        <Tool n="search" label={big ? "Fit in the window" : "Actual size"} on={big} go={() => setBig(!big)} />
        {i >= 0 ? <><Tool n="back" label="Previous" go={() => step(-1)} /><Tool n="fwd" label="Next" go={() => step(1)} /></> : null}
      </>} />
      <div className="mat" ref={mat} onPointerDown={pan} data-big={big || undefined} tabIndex={0} onDoubleClick={() => setBig(!big)}><img src={p.src} alt={p.alt} width={p.w} height={p.h} draggable={false} /></div>
      <footer className="cap">{f?.logo ? <Logo id={f.logo} s={30} /> : null}<p>{p.line}{/[.?!]$/.test(p.line) ? "" : "."}</p>{f?.folder === "games" ? <a className="btn pri" href={POWERLESS} target="_blank" rel="noopener noreferrer"><span>Play Powerless</span></a> : p.by ? <span>{p.by}</span> : null}</footer>
    </div>
  );
}
