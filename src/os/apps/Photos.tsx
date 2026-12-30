"use client";

import { useMemo, useState } from "react";
import { FILES, FOLDERS, type File, type Folder } from "../content";
import { Go } from "../Go";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Thumb } from "./Finder";
import { Bar, Seg } from "./ui";

/** One from each pile in turn, so no two of a kind hang side by side for long. */
const MIX: File[] = (() => {
  const pile = Object.fromEntries(FOLDERS.map((f) => [f.id, FILES.filter((x) => x.folder === f.id && (x.folder !== "ignaru" || x.w > x.h))])) as Record<Folder, File[]>, out: File[] = [];
  const turn: Folder[] = ["posters", "games", "hypjam", "ads", "branding", "sites", "posters", "3d", "ads", "logos", "ignaru", "posters", "sites", "ads", "branding"];
  for (let left = 1; left; ) { left = 0; for (const t of turn) { const x = pile[t].shift(); if (x) { out.push(x); left++; } } }
  return out;
})();

export function Photos({ phone }: AppProps) {
  const [pile, setPile] = useState<Folder | "all">("all"), [size, setSize] = useState(phone ? 130 : 176);
  const list = useMemo(() => (pile === "all" ? MIX : FILES.filter((f) => f.folder === pile)), [pile]);
  return (
    <div className="col photos">
      <Bar right={<input type="range" className="range small" min={90} max={320} value={size} style={{ "--v": `${((size - 90) / 230) * 100}%` } as React.CSSProperties} aria-label="Size of the pictures" onChange={(e) => setSize(+e.target.value)} />}>
        <Seg label="Show" value={pile} set={setPile} items={[{ id: "all" as const, name: "All" }, ...FOLDERS.map((f) => ({ id: f.id, name: f.name }))]} />
      </Bar>
      <div className="scroll hang" style={{ "--h": `${size}px` } as React.CSSProperties} tabIndex={-1}>
        {list.map((f) => (
          <Go key={f.id} style={{ "--r": f.w / f.h } as React.CSSProperties} aria-label={`${f.name}. ${f.line}`} to={`/w/${f.id}`} go={() => open("preview", f.id, f.name)}><Thumb f={f} /><span>{f.name}</span></Go>
        ))}
        <i />
      </div>
    </div>
  );
}
