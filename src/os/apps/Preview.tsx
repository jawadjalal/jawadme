"use client";

import { useState } from "react";
import { pieceById } from "@/lib/pieces";
import { FILES, fileById, sentence } from "../content";
import { get, set } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

export function Preview({ win }: AppProps) {
  const [big, setBig] = useState(false);
  const f = fileById(win.arg), old = f ? undefined : pieceById(win.arg ?? "");
  const pile = FILES.filter((x) => x.folder === f?.folder), i = f ? pile.indexOf(f) : -1;
  const step = (d: number) => { const n = pile[(i + d + pile.length) % pile.length]; setBig(false); set({ wins: get().wins.map((w) => (w.id === win.id ? { ...w, arg: n.id, title: n.name } : w)) }); };
  const p = f ?? (old ? { name: sentence(old.group), line: sentence(old.line), alt: old.alt, src: old.src, w: old.w, h: old.h, by: "" } : null);
  if (!p) return null;
  return (
    <div className="col preview" data-keys tabIndex={-1} onKeyDown={(e) => { if (i < 0) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
      <Bar title={p.name} right={<>
        <Tool n={big ? "fold" : "search"} label={big ? "Fit in the window" : "Actual size"} on={big} go={() => setBig(!big)} />
        {i >= 0 ? <><Tool n="back" label="Previous" go={() => step(-1)} /><Tool n="fwd" label="Next" go={() => step(1)} /></> : null}
      </>} />
      <div className="mat" data-big={big || undefined} tabIndex={0} onDoubleClick={() => setBig(!big)}><img src={p.src} alt={p.alt} width={p.w} height={p.h} draggable={false} /></div>
      <footer className="cap"><p>{p.line}{/[.?!]$/.test(p.line) ? "" : "."}</p>{p.by ? <span>{p.by}</span> : null}</footer>
    </div>
  );
}
