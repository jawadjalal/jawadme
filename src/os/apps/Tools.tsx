"use client";

import { useRef, useState } from "react";
import { TOOLS } from "../content";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const GROUPS = [...new Set(TOOLS.map((t) => t.group))];

export function Tools({ win }: AppProps) {
  const [id, setId] = useState(win.arg ?? "claude"), asked = useRef(win.arg);
  if (asked.current !== win.arg) { asked.current = win.arg; if (win.arg) setId(win.arg); }
  const t = TOOLS.find((x) => x.id === id) ?? TOOLS[0];
  return (
    <div className="col tools">
      <Bar title="Toolbox" />
      <div className="scroll peg">
        {GROUPS.map((g) => (
          <section key={g} aria-label={g}>
            <h3>{g}</h3>
            <ul>{TOOLS.filter((x) => x.group === g).map((x) => (
              <li key={x.id}><button aria-pressed={x === t} onClick={() => setId(x.id)} onDoubleClick={() => (x.app ? open(x.app) : window.open(x.href, "_blank", "noopener"))}><img src={`/os/icons/${x.id}.webp`} alt="" width={128} height={128} /><span>{x.name}</span></button></li>
            ))}</ul>
          </section>
        ))}
      </div>
      <footer className="cap"><p><b>{t.name}.</b> {t.line}</p>{t.app ? <button className="btn" onClick={() => open(t.app!)}>Open it here</button> : <a className="btn" href={t.href} target="_blank" rel="noopener noreferrer">Their site</a>}</footer>
    </div>
  );
}
