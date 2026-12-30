"use client";

import { useRef, useState } from "react";
import { BEVEL, COSMOS } from "@/lib/design";
import { Glyph } from "../art";
import { FILES, MAGNITUDE, POWERLESS, fileById, type File } from "../content";
import type { AppProps } from "../Desktop";
import { Go } from "../Go";
import { open, turn } from "../store";
import { Bar, Seg, Tool } from "./ui";

const shelves = {
  games: FILES.filter((f) => f.folder === "games"),
  bevel: BEVEL.map((piece) => fileById(piece.id)!),
  art: COSMOS.map((piece) => fileById(piece.id)!),
};
type Shelf = keyof typeof shelves;

function Games() {
  return (
    <div className="studio-copy">
      <h2>Powerless</h2>
      <p>I made a browser RPG where you forge a sword twice your size, lose it in the first fight and start again with your bare hands.</p>
      <a className="btn pri big" href={POWERLESS} target="_blank" rel="noopener noreferrer"><span>Play Powerless</span><Glyph n="out" /></a>
      <div className="studio-next">
        <h3>Magnitude</h3>
        <p>You start as a mote in this incremental RPG.</p>
        <a href={MAGNITUDE} target="_blank" rel="noopener noreferrer" aria-label="Sign in to play Magnitude">Sign in to play <Glyph n="out" s={14} /></a>
      </div>
    </div>
  );
}

function Credits({ team, picture }: { team: boolean; picture: File }) {
  return (
    <div className="studio-copy">
      <h2>{team ? "Bevel" : "My 3D art"}</h2>
      <p>{team ? "I founded Bevel, a team of 3D artists. These are some of the worlds and characters we made together." : "I made art for Blade Ball and Fish It! on Roblox. The swords and creatures are from my early days at Cosmos Models."}</p>
      <div className="studio-next">
        <h3>{picture.name}</h3>
        <p>{picture.line}</p>
        <Go className="btn big" to={`/w/${picture.id}`} go={() => open("preview", picture.id, picture.name)}>Open in Preview</Go>
      </div>
    </div>
  );
}

function Collection({ shelf }: { shelf: Shelf }) {
  const list = shelves[shelf], [at, setAt] = useState(0), reel = useRef<HTMLDivElement>(null);
  const picture = list[at];
  function choose(i: number) {
    const next = (i + list.length) % list.length;
    setAt(next);
    reel.current?.children[next].scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  return (
    <div className="scroll studio-space">
      <div className="studio-layout">
        <figure className="studio-view" data-keys tabIndex={0} aria-label="Gallery" onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          choose(at + (e.key === "ArrowRight" ? 1 : -1));
        }}>
          <Go className="studio-photo" to={`/w/${picture.id}`} go={() => open("preview", picture.id, picture.name)} aria-label={`See ${picture.name} in Preview`}>
            <img src={picture.src} width={picture.w} height={picture.h} alt={picture.alt} draggable={false} fetchPriority="high" />
          </Go>
          <figcaption>
            <span aria-live="polite">{shelf === "games" ? picture.line : picture.by}</span>
            <Tool n="back" label="Previous picture" go={() => choose(at - 1)} />
            <span className="studio-count">{at + 1} of {list.length}</span>
            <Tool n="fwd" label="Next picture" go={() => choose(at + 1)} />
          </figcaption>
          <div className="studio-reel" ref={reel}>
            {list.map((f, i) => <button key={f.id} type="button" aria-label={f.name} title={f.name} aria-pressed={i === at} onClick={() => choose(i)}>
              <img src={f.sm} width={f.w} height={f.h} draggable={false} alt="" />
            </button>)}
          </div>
        </figure>
        {shelf === "games" ? <Games /> : <Credits team={shelf === "bevel"} picture={picture} />}
      </div>
    </div>
  );
}

export function Studio({ win }: AppProps) {
  const shelf = win.arg === "bevel" || win.arg === "art" ? win.arg : "games";
  return (
    <div className="col studio">
      <Bar right={<Go className="studio-call" to="/contact" go={() => open("calendar")}>Book a call</Go>}>
        <h2>Roblox Studio</h2>
        <Seg<Shelf> label="Collection" value={shelf} set={(v) => turn(win.id, v)}
          items={[{ id: "games", name: "Games" }, { id: "bevel", name: "Bevel" }, { id: "art", name: "My 3D art" }]} />
      </Bar>
      <Collection shelf={shelf} key={shelf} />
    </div>
  );
}
