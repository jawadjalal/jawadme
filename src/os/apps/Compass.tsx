"use client";

import { useRef, useState } from "react";
import { Glyph } from "../art";
import { SITE_GROUPS, SITE_LIST } from "../content";
import { Logo } from "../Logo";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

export function Compass({ win }: AppProps) {
  const [road, setRoad] = useState<(string | null)[]>([win.arg ?? null]), [at, setAt] = useState(0), asked = useRef(win.ask);
  const go = (id: string | null) => { if (id !== road[at]) { setRoad([...road.slice(0, at + 1), id]); setAt(at + 1); } };
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) go(win.arg); }
  const s = SITE_LIST.find((x) => x.id === road[at]);
  return (
    <div className="col compass">
      <Bar right={s?.url ? <a className="tool" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.name} for real`} title="Open the real one"><Glyph n="out" s={17} /></a> : <span className="tool" />}>
        <Tool n="back" label="Back" off={at === 0} go={() => setAt(at - 1)} />
        <Tool n="fwd" label="Forward" off={at === road.length - 1} go={() => setAt(at + 1)} />
        <button className="addr" aria-label="Go to the start page" onClick={() => go(null)}>{s ? s.url?.replace("https://", "") ?? s.name : "Sites I’ve designed and built"}</button>
      </Bar>
      {s ? (
        <div className="scroll web" key={s.id} tabIndex={0}>
          <p>{s.logo ? <Logo id={s.logo} s={22} /> : null}<span>{s.line}{s.url ? <> <a href={s.url} target="_blank" rel="noopener noreferrer">Open the real one</a>.</> : null}</span></p>
          <img src={s.tall ?? s.shot} alt={`The ${s.name} site`} />
        </div>
      ) : (
        <div className="scroll start">
          {SITE_GROUPS.map((g) => (
            <section key={g.name} aria-label={g.name}>
              <h2>{g.name}</h2>
              <div>{g.sites.map((x) => <button key={x.id} onClick={() => go(x.id)}><img className="pg" src={x.shot} alt="" loading="lazy" width={1440} height={900} />{x.logo ? <Logo id={x.logo} s={30} /> : null}<span><b>{x.name}</b>{x.line}</span></button>)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
