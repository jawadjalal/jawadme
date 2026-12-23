"use client";

import { APPS, icon, isApp } from "../registry";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const SPEC = [["Model", "Jawad Jalal"], ["Made in", "London"], ["Processor", "One, on tea"], ["Memory", "Every pixel"], ["Display", "Ink on paper"]];

export function About({ win }: AppProps) {
  const a = win.arg && isApp(win.arg) ? win.arg : null;
  return (
    <div className="col about">
      <Bar />
      {a ? (
        <>
          <img src={icon(a)} alt="" width={112} height={112} />
          <h2>{APPS[a].name}</h2>
          <p>{APPS[a].line}.</p>
          <p className="dim">This is a drawing of it, not the real one.</p>
          <button className="btn" onClick={() => open(a)}>Open it</button>
        </>
      ) : (
        <>
          <img className="inked" src="/ink/m-laptop.webp" alt="" width={150} height={150} />
          <h2>jawadOS</h2>
          <p className="dim">Primrose Hill, version 1.0</p>
          <dl>{SPEC.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="btn" onClick={() => open("notes", "hello")}>More about me</button>
        </>
      )}
    </div>
  );
}
