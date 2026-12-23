"use client";

import { useRef, useState } from "react";
import { AMBITIOUS } from "@/content/jj";
import { EMAIL, JOBS, LINKS, TEA } from "../content";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Side } from "./ui";

const Ink = ({ n, s = 96 }: { n: string; s?: number }) => <img className="inked" src={`/ink/${n}.webp`} alt="" width={s} height={s} loading="lazy" />;
const Out = ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>;

type Note = { id: string; name: string; peek: string; body: () => React.ReactNode };
const NOTES: Note[] = [
  {
    id: "hello", name: "I design it, then I build it", peek: "Ads, websites, apps and 3D",
    body: () => (
      <>
        <Ink n="m-sketchbook" s={150} />
        <p>I&apos;m Jawad. I live in London, and I make ads, websites, apps and 3D.</p>
        <p>I ran a 3D team that made swords and monsters for Roblox games. I redesigned Okara without being asked, and got the internship. I designed MenuFit, which 1.5 million people use to eat out healthy.</p>
        <p>I still make ads for companies who never asked for one. They&apos;re <button className="u" onClick={() => open("photos")}>all on the wall</button>.</p>
        <p>Now I&apos;m building <Out to="https://hypjam.com">Hypjam</Out>.</p>
        <p className="links"><Out to={LINKS.x}>X</Out><Out to={LINKS.github}>GitHub</Out><Out to={LINKS.linkedin}>LinkedIn</Out><Out to={LINKS.instagram}>Instagram</Out><Out to={LINKS.youtube}>YouTube</Out><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </>
    ),
  },
  {
    id: "jobs", name: "Where I've worked", peek: "Hypjam, MenuFit, Okara, Bevel",
    body: () => (
      <ul className="jobs">
        {JOBS.map((j) => (
          <li key={j.co}><Ink n={j.ink} s={74} /><div><h3><Out to={j.href}>{j.co}</Out><small>{j.role}. {j.when}.</small></h3><p>{j.line}</p></div></li>
        ))}
      </ul>
    ),
  },
  {
    id: "okara", name: "How I got into Okara", peek: "One week, then one day",
    body: () => (
      <>
        <Ink n="okara" s={150} />
        <ol className="steps"><li>Used their free plan for a week.</li><li>Pulled it apart, rebuilt it my way, and shipped the teardown in a day.</li><li>That was the application.</li></ol>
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
        <p>You&apos;re building something. You&apos;re impatient about it, and you don&apos;t wait for permission.</p>
        <p>Tell me what you&apos;re working on and where it&apos;s stuck. I&apos;ll tell you what I&apos;d do.</p>
        <p>{AMBITIOUS.body[2].split(". ").at(-1)?.replace("Fifteen minutes, and y", "Fifteen minutes. Y")}</p>
        <button className="btn pri big" onClick={() => open("calendar")}><span>Pick a time</span></button>
      </>
    ),
  },
  {
    id: "site", name: "How this was made", peek: "It's all drawn by a script",
    body: () => (
      <>
        <Ink n="pen" s={150} />
        <p>London was modelled in Blender, then handed to a small program that draws it one pen stroke at a time. The icons and the edges of the windows came out of the same pen.</p>
        <p>The sun is where the sun is. When it goes down in London, it goes down here.</p>
        <p>It looks like a Mac because I like Macs. Apple had nothing to do with it.</p>
      </>
    ),
  },
];

export function Notes({ win }: AppProps) {
  const [id, setId] = useState(win.arg ?? "hello"), asked = useRef(win.arg);
  if (asked.current !== win.arg) { asked.current = win.arg; if (win.arg) setId(win.arg); }
  const n = NOTES.find((x) => x.id === id) ?? NOTES[0], Body = n.body;
  return (
    <div className="app notes">
      <Side label="Notes">
        {NOTES.map((x) => <button key={x.id} className="nt" aria-current={x === n || undefined} onClick={() => setId(x.id)}><b>{x.name}</b><span>{x.peek}</span></button>)}
      </Side>
      <div className="col">
        <Bar lights={false} />
        <article className="scroll page" key={n.id} tabIndex={0}><h1>{n.name}</h1><Body /></article>
      </div>
    </div>
  );
}
