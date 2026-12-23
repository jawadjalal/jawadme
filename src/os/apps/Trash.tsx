"use client";

import { useState } from "react";
import { set, useOS } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const BIN = [
  { id: "serif", name: "Serif fonts", say: "Letters with little feet. Never again.", pic: "/os/icons/paper.webp" },
  { id: "last", name: "The last website", say: "It was fine. Fine is what the trash is for.", pic: "/os/old/last.webp", shot: true },
  { id: "glow", name: "Purple gradient", say: "Every website had one. Mine doesn't now.", pic: "/os/icons/paper.webp" },
  { id: "eyebrow", name: "TINY CAPS", say: "The little words above the big words. Nobody read them.", pic: "/os/icons/paper.webp" },
  { id: "panel", name: "Rounded cards", say: "Cards in cards in cards.", pic: "/os/icons/folder.webp" },
];

export function Trash(_: AppProps) {
  const empty = useOS((s) => s.emptied), [sel, setSel] = useState<string | null>(null), f = BIN.find((b) => b.id === sel);
  return (
    <div className="col trash">
      <Bar title="Trash" right={<button className="btn" disabled={empty} onClick={() => { set({ emptied: true }); setSel(null); }}>Empty</button>} />
      <div className="files as-icons">
        {empty ? <p className="empty">Clean slate.</p> : BIN.map((b) => (
          <button key={b.id} className="fi" aria-pressed={sel === b.id} onClick={() => setSel(b.id)}><span className="ph" data-bare={!b.shot || undefined}><img src={b.pic} alt="" draggable={false} /></span><span className="nm">{b.name}</span></button>
        ))}
      </div>
      <footer className="foot"><span>{empty ? "Nothing in here." : f ? f.say : "Things this website used to have."}</span></footer>
    </div>
  );
}
