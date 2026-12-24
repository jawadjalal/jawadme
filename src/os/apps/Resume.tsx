"use client";

import { RESUME as R } from "@/content/resume";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const Pairs = ({ list }: { list: [string, string][] }) => <dl>{list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

/** The resume as a page on Preview's grey mat. It is real text, so it reads on a phone; the PDF is one button away. */
export function Resume(_: AppProps) {
  return (
    <div className="col resume" data-keys tabIndex={-1}>
      <Bar title="Resume" right={<>
        <a className="btn" href={R.file} target="_blank" rel="noopener">Open PDF</a>
        <a className="btn pri" href={R.file} download="Jawad Jalal resume.pdf">Download</a>
      </>} />
      <div className="desk-mat" tabIndex={0}>
        <article className="sheet-a4">
          <header>
            <div><h1>{R.name}</h1><p>{R.title}</p></div>
            <ul>{R.contact.map(([say, href]) => <li key={say}><a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{say}</a></li>)}</ul>
          </header>
          <p>{R.summary}</p>
          <h2>Experience</h2>
          {R.jobs.map((j) => (
            <section key={j.co}>
              <div><h3>{j.url ? <a href={`https://${j.url}`} target="_blank" rel="noopener noreferrer">{j.co}</a> : j.co}</h3><small>{j.role}</small><small>{j.when}</small></div>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </section>
          ))}
          <div className="two">
            <div><h2>Things I’ve built</h2><Pairs list={R.builds} /></div>
            <div><h2>Skills</h2><Pairs list={R.skills} /><h2>Before that</h2><Pairs list={R.earlier} /></div>
          </div>
        </article>
      </div>
    </div>
  );
}
