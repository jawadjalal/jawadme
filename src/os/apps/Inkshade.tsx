"use client";

// The game, with pictures from it. It plays on its own page.

import { useState } from "react";
import { track } from "@/lib/track";
import type { AppProps } from "../Desktop";
import { GAME } from "../game";
import { Bar } from "./ui";

export function Inkshade(_: AppProps) {
  const [n, setN] = useState(0), shot = GAME.shots[n]!;
  return (
    <div className="col game">
      <Bar title={GAME.name} />
      <div className="screen">
        <img src={`/os/game/${shot.id}.webp`} alt={shot.alt} width={1200} height={750} draggable={false} />
      </div>
      <div className="shots" role="radiogroup" aria-label="Pictures">
        {GAME.shots.map((s, i) => (
          <button key={s.id} role="radio" aria-checked={i === n} aria-label={s.alt} onClick={() => setN(i)}>
            <img src={`/os/game/${s.id}-sm.webp`} alt="" width={240} height={150} loading="lazy" draggable={false} />
          </button>
        ))}
      </div>
      <footer className="cap">
        <p>My Roblox game. It plays in your browser while I finish the Roblox version.</p>
        <a className="btn pri" href={GAME.play} target="_blank" rel="noopener" onClick={() => track("game_play")}><span>Play</span></a>
      </footer>
    </div>
  );
}
