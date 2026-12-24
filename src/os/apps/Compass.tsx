"use client";

import { useRef, useState } from "react";
import { Glyph } from "../art";
import { SITE_GROUPS, SITE_LIST } from "../content";
import { Logo } from "../Logo";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

/** The ones whose servers let another page frame them (checked Dec 2026). The rest are shown as pictures. */
const LIVE = new Set(["menufit", "coresrent", "bevel"]);
const bare = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Compass({ win, phone }: AppProps) {
  const [typed, setTyped] = useState<string | null>(null), [q, setQ] = useState(""), [turn, setTurn] = useState(0);
  const [road, setRoad] = useState<(string | null)[]>([win.arg ?? null]), [at, setAt] = useState(0), asked = useRef(win.ask);
  const go = (id: string | null) => { setQ(""); setTyped(null); if (id !== road[at]) { setRoad([...road.slice(0, at + 1), id]); setAt(at + 1); } };
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) go(win.arg); }
  const s = SITE_LIST.find((x) => x.id === road[at]);
  // a phone gets the picture: some sites send phones off to an app store, which a frame can’t follow
  const live = !phone && s && s.url && LIVE.has(s.id);
  /** What Enter does: one of these sites, an address out on the web in a real tab, or else a search of these. */
  const enter = (e: React.FormEvent) => {
    e.preventDefault();
    const t = bare((typed ?? "").trim());
    if (!t) return go(null);
    const hit = SITE_LIST.find((x) => x.name.toLowerCase() === t || (x.url && bare(x.url) === t)) ?? SITE_LIST.find((x) => x.name.toLowerCase().startsWith(t));
    if (hit) go(hit.id);
    else if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) { window.open(`https://${t}`, "_blank", "noopener"); setTyped(null); }
    else { go(null); setQ(t); }
    (document.activeElement as HTMLElement)?.blur();
  };
  const found = (x: { name: string; line: string; url?: string }) => !q || `${x.name} ${x.line} ${x.url ?? ""}`.toLowerCase().includes(q);
  return (
    <div className="col compass">
      <Bar right={s?.url ? <a className="tool" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.name} for real`} title="Open the real one"><Glyph n="out" s={17} /></a> : <span className="tool" />}>
        <Tool n="back" label="Back" off={at === 0} go={() => setAt(at - 1)} />
        <Tool n="fwd" label="Forward" off={at === road.length - 1} go={() => setAt(at + 1)} />
        {phone ? null : <Tool n="grid" label="All sites" off={!s && !q} go={() => go(null)} />}
        <form className="addr-form" onSubmit={enter}>
          <input className="addr" aria-label="Address and search" spellCheck={false} autoCapitalize="off" autoComplete="off" enterKeyHint="go" placeholder="Search my sites, or type an address"
            value={typed ?? (s ? (s.url ? bare(s.url) : s.name) : q)} onChange={(e) => setTyped(e.target.value)} onFocus={(e) => e.currentTarget.select()} onBlur={() => setTyped(null)}
            onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.blur(); }} />
        </form>
      </Bar>
      {s && live ? (
        <div className="col web" key={`${s.id}${turn}`}>
          <p>{s.logo ? <Logo id={s.logo} s={22} /> : null}<span>{s.line} This is the real site, live.</span><button className="u" onClick={() => setTurn(turn + 1)}>Reload</button></p>
          <iframe src={s.url} title={`${s.name}, live`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />
        </div>
      ) : s ? (
        <div className="scroll web" key={s.id} tabIndex={0}>
          <p>{s.logo ? <Logo id={s.logo} s={22} /> : null}<span>{s.line}{s.url ? <> <a href={s.url} target="_blank" rel="noopener noreferrer">Open the real one</a>.</> : null}</span></p>
          <img src={s.tall ?? s.shot} alt={`The ${s.name} site`} />
        </div>
      ) : (
        <div className="scroll start">
          {q && !SITE_LIST.some(found) ? <p className="empty">None of my sites match. <a href={`https://duckduckgo.com/?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer">Search the web for “{q}”</a></p> : null}
          {SITE_GROUPS.filter((g) => g.sites.some(found)).map((g) => (
            <section key={g.name} aria-label={g.name}>
              <h2>{g.name}</h2>
              <div>{g.sites.filter(found).map((x) => <button key={x.id} onClick={() => go(x.id)}><img className="pg" src={x.shot} alt="" loading="lazy" width={1440} height={900} />{x.logo ? <Logo id={x.logo} s={30} /> : null}<span><b>{x.name}</b>{x.line}</span></button>)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
