"use client";

import { useRef, useState } from "react";
import { CLIENTS, EMAIL, JOBS, LINKS, SOCIAL, TEA, fileById } from "../content";
import { FAQ } from "@/lib/facts";
import { Go } from "../Go";
import { Logo } from "../Logo";
import { pathFor } from "../pages";
import { open, turn } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Side, Strip } from "./ui";

const Ink = ({ n, s = 96 }: { n: string; s?: number }) => <img className="inked" src={`/ink/${n}.webp`} alt="" width={s} height={s} loading="lazy" />;
const Read = ({ slug, children }: { slug: string; children: React.ReactNode }) => <Go className="u" to={`/blog/${slug}`} go={() => open("blog", slug)}>{children}</Go>;
const Out = ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>;

/** A company in the middle of a sentence, with its logo, opening the thing itself. */
const Co = ({ id }: { id: string }) => { const j = JOBS.find((x) => x.logo === id)!; return <a className="co" href={j.href} target="_blank" rel="noopener noreferrer"><Logo id={id} s={19} />{j.co}</a>; };

type Note = { id: string; name: string; peek: string; body: () => React.ReactNode };
const NOTES: Note[] = [
  {
    id: "hello", name: "I design it, then I build it", peek: "Ads, websites, apps and 3D",
    body: () => (
      <>
        <Ink n="m-sketchbook" s={150} />
        <p>I’m Jawad. I live in London, and I make ads, websites, apps and 3D.</p>
        <p>Right now I’m building <Co id="hypjam" />. Before that I designed <Co id="menufit" />, which 1.5 million people use to eat out healthy, and redesigned <Co id="okara" /> without being asked, which got me the internship.</p>
        <p>I also built <Co id="ignaru" />, a design tool for coding agents, and ran <Co id="bevel" />, a 3D team that made swords and monsters for Roblox games.</p>
        <p>I still make ads for companies who never asked for one. They’re <button className="u" onClick={() => open("photos")}>all on the wall</button>.</p>
        <Strip ids={["brick-camera", "jam-books", "cosmos-lantern", "posthog-n13-ad1", "site-mercy"]} />
        <p>I wrote down <Read slug="how-i-got-into-okara">how I got into Okara</Read>, and <Read slug="i-redrew-macos-in-ink">how this website was made</Read>.</p>
        <p className="links">{SOCIAL.map(([id, name]) => <a key={id} href={LINKS[id]} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}><Logo id={id} s={32} /></a>)}<a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </>
    ),
  },
  {
    id: "jobs", name: "Where I’ve worked", peek: "Hypjam, MenuFit, Okara",
    body: () => (
      <>
        <ul className="jobs">
          {JOBS.map((j) => { const f = fileById(j.pic); return (
            <li key={j.co}>
              <Logo id={j.logo} s={52} />
              <div><h3><Out to={j.href}>{j.co}</Out><small>{j.role}. {j.when}.</small></h3><p>{j.line}</p></div>
              {f ? <button className="shot" aria-label={`Open ${f.name}`} onClick={() => open("preview", f.id, f.name)}><img src={f.sm} alt={f.alt} loading="lazy" /></button> : <a className="shot" href={j.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${j.co}`}><img src="/os/okara.webp" alt="Okara’s home page: Meet Okara, the AI CMO" loading="lazy" /></a>}
            </li>
          ); })}
        </ul>
        <h2>Also worked with</h2>
        <ul className="clients">{CLIENTS.map((c) => <li key={c.co}><a href={c.href} target="_blank" rel="noopener noreferrer"><Logo id={c.logo} s={36} /><span><b>{c.co}</b><small>{c.what}</small></span></a></li>)}</ul>
      </>
    ),
  },
  {
    id: "call", name: "What happens on a call", peek: "It takes one cup of tea",
    body: () => (
      <>
        <Ink n="m-tea" s={150} />
        <dl className="tea">{TEA.map((t) => <div key={t.at}><dt>{t.at}</dt><dd>{t.line}</dd></div>)}</dl>
        <button className="btn pri big" onClick={() => open("calendar")}><span>Pick a time</span></button>
      </>
    ),
  },
  {
    id: "ambitious", name: "Are you ambitious?", peek: "Who I want to talk to",
    body: () => (
      <>
        <Ink n="m-rocket" s={150} />
        <p>You’re building something. You’re impatient about it, and you don’t wait for permission.</p>
        <p>Tell me what you’re working on and where it’s stuck. I’ll tell you what I’d do.</p>
        <p>Fifteen minutes. You’ll know if I’m useful.</p>
        <button className="btn pri big" onClick={() => open("calendar")}><span>Pick a time</span></button>
      </>
    ),
  },
  {
    id: "answers", name: "Short answers", peek: "Who, what, where",
    body: () => <dl className="qa">{FAQ.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>,
  },
];

export function Notes({ win }: AppProps) {
  const [id, setId] = useState(win.arg ?? "hello"), asked = useRef(win.ask);
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) setId(win.arg); }
  const n = NOTES.find((x) => x.id === id) ?? NOTES[0], Body = n.body;
  return (
    <div className="app notes">
      <Side label="Notes">
        {NOTES.map((x) => <Go key={x.id} className="nt" aria-current={x === n || undefined} to={pathFor("notes", x.id)} go={() => { setId(x.id); turn(win.id, x.id); }}><b>{x.name}</b><span>{x.peek}</span></Go>)}
      </Side>
      <div className="col">
        <Bar lights={false} />
        <article className="scroll page" key={n.id} tabIndex={0}><h1>{n.name}</h1><Body /></article>
      </div>
    </div>
  );
}
