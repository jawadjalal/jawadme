"use client";

// What I've written, as a program: the front page, and one post at a time.

import { Fragment } from "react";
import { POSTS, coverOf, day, postBySlug, type Block, type Post } from "@/content/posts";
import { track } from "@/lib/track";
import type { AppProps } from "../Desktop";
import { Go } from "../Go";
import { open, turn } from "../store";
import { Plays } from "./Plays";
import { Bar, Strip, Tool } from "./ui";

/** [words](address) becomes a link. Addresses on this site open on this machine. */
const Words = ({ t }: { t: string }) => (
  <>{t.split(/(\[[^\]]+\]\([^)]+\))/).map((s, i) => {
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(s);
    if (!m) return <Fragment key={i}>{s}</Fragment>;
    const app = ({ "/work": "photos", "/uses": "tools", "/contact": "calendar" } as const)[m[2]];
    return app ? <Go key={i} className="u" to={m[2]} go={() => open(app)}>{m[1]}</Go> : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
  })}</>
);

const Cover = ({ p, big }: { p: Post; big?: boolean }) => (
  <picture className="cover">
    <source srcSet={coverOf(p).replace("webp", "avif")} type="image/avif" />
    <img className="inked" src={coverOf(p)} alt={p.cover} width={1200} height={675} draggable={false} loading={big ? "eager" : "lazy"} />
  </picture>
);

function Part({ b }: { b: Block }) {
  if (typeof b === "string") return <p><Words t={b} /></p>;
  if ("h" in b) return <h2>{b.h}</h2>;
  if ("list" in b) return <ul>{b.list.map((l) => <li key={l}><Words t={l} /></li>)}</ul>;
  if ("play" in b) return <Plays kind={b.play} say={b.say} />;
  return <Strip ids={b.pics} />;
}

export function Blog({ win }: AppProps) {
  const p = postBySlug(win.arg), go = (x?: Post) => turn(win.id, x?.slug, x?.title);
  if (!p) return (
    <div className="col blog">
      <Bar title="Blog" />
      <div className="scroll front" tabIndex={-1}>
        {POSTS.map((x, i) => <Go key={x.slug} className="entry" to={`/blog/${x.slug}`} go={() => go(x)}><Cover p={x} big={!i} /><span><b>{x.title}</b><time dateTime={x.date}>{day(x.date)}</time></span></Go>)}
      </div>
    </div>
  );
  const next = POSTS[(POSTS.indexOf(p) + 1) % POSTS.length];
  return (
    <div className="col blog">
      <Bar><Tool n="back" label="All posts" go={() => go()} /></Bar>
      <article className="scroll jpost" key={p.slug} tabIndex={0}>
        <h1>{p.title}</h1>
        <time dateTime={p.date}>{day(p.date)}</time>
        <Cover p={p} big />
        {p.body.map((b, i) => <Part key={i} b={b} />)}
        {p.faq ? <dl>{p.faq.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl> : null}
        <footer>
          <Go className="entry" to={`/blog/${next.slug}`} go={() => go(next)}><Cover p={next} /><span><b>{next.title}</b>Read this next</span></Go>
          <button className="btn pri big" onClick={() => { track("book_open", { src: "blog" }); open("calendar"); }}><span>Book a call</span></button>
        </footer>
      </article>
    </div>
  );
}
