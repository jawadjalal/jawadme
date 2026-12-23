"use client";

import { useState } from "react";
import { set, useOS } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const BIN = [
  { id: "serif", name: "Serif fonts", say: "Letters with little feet. Never again.", was: "Aa" },
  { id: "last", name: "The last website", say: "It was fine. Fine is what the trash is for." },
  { id: "glow", name: "Purple gradient", say: "Every website had one. Mine doesn’t now.", was: <i /> },
  { id: "eyebrow", name: "Tiny capitals", say: "The little words above the big words. Nobody read them.", was: <>FEATURES<i /><i /></> },
  { id: "panel", name: "Rounded cards", say: "Cards in cards in cards.", was: <i><i><i /></i></i> },
];

export function Trash(_: AppProps) {
  const empty = useOS((s) => s.emptied), [sel, setSel] = useState<string | null>(null), f = BIN.find((b) => b.id === sel);
  return (
    <div className="col trash">
      <Bar title="Trash" right={<button className="btn" disabled={empty} onClick={() => { set({ emptied: true }); setSel(null); }}>Empty</button>} />
      <div className="files as-icons">
        {empty ? <p className="empty">Clean slate.</p> : BIN.map((b) => (
          <button key={b.id} className="fi" aria-pressed={sel === b.id} onClick={() => setSel(b.id)}><span className="ph" data-bare={b.was ? true : undefined}>{b.was ? <span className={`gone ${b.id}`} aria-hidden="true">{b.was}</span> : <img src="/os/old/last.webp" alt="" draggable={false} />}</span><span className="nm">{b.name}</span></button>
        ))}
      </div>
      <footer className="foot"><span>{empty ? "Nothing in here." : f ? f.say : "Things this website used to have."}</span></footer>
    </div>
  );
}
