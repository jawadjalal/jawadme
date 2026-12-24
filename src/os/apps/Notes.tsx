"use client";

import { useEffect, useRef, useState } from "react";
import { BEST, CLIENTS, EMAIL, JOBS, KIND, LINKS, PHONE, SOCIAL, TEA, fileById } from "../content";
import { FAQ } from "@/lib/facts";
import { Face } from "../art";
import { Go } from "../Go";
import { Logo } from "../Logo";
import { linkFor } from "../pages";
import { open, turn } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Side } from "./ui";

const Ink = ({ n, s = 96 }: { n: string; s?: number }) => <img className="inked" src={`/ink/${n}.webp`} alt="" width={s} height={s} loading="lazy" />;
const Out = ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>;

/** A company in the middle of a sentence, with its logo, opening the thing itself. */
const Co = ({ id }: { id: string }) => { const j = JOBS.find((x) => x.logo === id)!; return <a className="co" href={j.href} target="_blank" rel="noopener noreferrer"><Logo id={id} s={19} />{j.co}</a>; };

type Note = { id: string; name: string; peek: string; body: () => React.ReactNode };
const NOTES: Note[] = [
  {
    id: "hello", name: "I design it, then I build it", peek: "Ads, websites, apps and 3D",
    body: () => (
      <>
        <div className="me">
          <Face s={104} />
          <p>I’m Jawad. I live in London, and I make ads, websites, apps and 3D.</p>
        </div>
        <div className="reach">
          <div><a href={`sms:${PHONE.replace(/ /g, "")}`}>{PHONE}</a><span>Text me. I’ll respond to every message.</span></div>
          <button className="btn big" onClick={() => open("mail")}><span>Send a message</span></button>
          <button className="btn pri big" onClick={() => open("calendar")}><span>Book a call</span></button>
        </div>
        <h2>Ads I made for companies that never asked</h2>
        <ul className="hung">{BEST.map((id) => { const f = fileById(id)!; return <li key={id}><button aria-label={`Open ${f.name}`} title={f.name} onClick={() => open("preview", f.id, f.name)}><img src={f.sm} alt={f.alt} width={480} height={600} loading="lazy" draggable={false} /></button></li>; })}</ul>
        <button className="u more" onClick={() => open("finder", "ads")}>See all of them</button>
        <h2>People have been kind</h2>
        <ul className="kind">{KIND.slice(1, 3).map(([at, name, post, words]) => <li key={post}><a href={`https://x.com/${at}/status/${post}`} target="_blank" rel="noopener noreferrer"><q>{words}</q><span><b>{name}</b> @{at}</span></a></li>)}</ul>
        <button className="u more" onClick={() => open("notes", "kind")}>Read the rest</button>
        <h2>What I’m up to</h2>
        <p>Right now I’m building <Co id="hypjam" />. Before that I designed <Co id="menufit" />, which 1.5 million people use to eat out healthy, and redesigned <Co id="okara" /> without being asked, which got me the internship.</p>
        <p>I also built <Co id="ignaru" />, a design tool for coding agents, and ran <Co id="bevel" />, a 3D team that made swords and monsters for Roblox games.</p>
        <button className="u more" onClick={() => open("resume")}>Read my resume</button>
        <p className="links">{SOCIAL.map(([id, name]) => <a key={id} href={LINKS[id]} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}><Logo id={id} s={32} /></a>)}<a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </>
    ),
  },
  {
    id: "kind", name: "Kind words", peek: "What people said on X",
    body: () => (
      <ul className="kind">
        {KIND.map(([at, name, post, words]) => <li key={post}><a href={`https://x.com/${at}/status/${post}`} target="_blank" rel="noopener noreferrer"><q>{words}</q><span><b>{name}</b> @{at}</span></a></li>)}
      </ul>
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
    id: "okara", name: "How I got into Okara", peek: "One week, then one day",
    body: () => (
      <>
        <ol className="steps"><li>Used their free plan for a week.</li><li>Pulled it apart, rebuilt it my way, and shipped the teardown in a day.</li><li>That was the application.</li></ol>
        <a className="big-shot" href="https://okara.ai" target="_blank" rel="noopener noreferrer"><img src="/os/okara.webp" alt="Okara’s home page: Meet Okara, the AI CMO" loading="lazy" width={1000} height={525} /></a>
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
  {
    id: "site", name: "How this was made", peek: "It’s all drawn by a script",
    body: () => (
      <>
        <Ink n="pen" s={150} />
        <p>London was modelled in Blender, then handed to a small program that draws it one pen stroke at a time. The icons and the edges of the windows came out of the same pen.</p>
        <p>The sun is where the sun is. When it goes down in London, it goes down here.</p>
        <p>It looks like a Mac because I like Macs. Apple had nothing to do with it.</p>
        <div className="with">{["claude", "blender", "nextdotjs", "react", "vercel"].map((id) => <button key={id} aria-label={`${id === "nextdotjs" ? "Next.js" : id} in the toolbox`} onClick={() => open("tools", id)}><Logo id={id} s={40} /></button>)}</div>
      </>
    ),
  },
];

export function Notes({ win, phone }: AppProps) {
  const [id, setId] = useState(win.arg ?? "hello"), asked = useRef(win.ask), [mine, setMine] = useState("");
  // the visitor's own note lives in their browser and nowhere else
  useEffect(() => { try { setMine(localStorage.getItem("jawados-note") ?? ""); } catch {} }, []);
  const write = (t: string) => { setMine(t); try { localStorage.setItem("jawados-note", t); } catch {} };
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) setId(win.arg); }
  const own = id === "yours", n = NOTES.find((x) => x.id === id) ?? NOTES[0], Body = n.body;
  return (
    <div className="app notes">
      <Side label="Notes">
        {NOTES.map((x) => <Go key={x.id} className="nt" aria-current={(!own && x === n) || undefined} to={linkFor("notes", x.id)} go={() => { setId(x.id); turn(win.id, x.id); }}><b>{x.name}</b><span>{x.peek}</span></Go>)}
        <button className="nt" aria-current={own || undefined} onClick={() => setId("yours")}><b>{mine.trim().split("\n")[0] || "New note"}</b><span>Yours. It stays in this browser.</span></button>
      </Side>
      <div className="col">
        <Bar lights={false} right={own ? <button className="btn pri" disabled={!mine.trim()} onClick={() => open("mail", mine)}>Send it to Jawad</button> : phone ? null : <button className="btn" onClick={() => setId("yours")}>New note</button>} />
        {own ? <textarea className="page own" autoFocus value={mine} onChange={(e) => write(e.target.value)} aria-label="Your note" placeholder="Write anything. What are you building?" maxLength={3900} />
          : <article className="scroll page" key={n.id} tabIndex={0}><h1>{n.name}</h1><Body /></article>}
      </div>
    </div>
  );
}
