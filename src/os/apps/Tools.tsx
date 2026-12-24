"use client";

import { useRef, useState } from "react";
import { TOOLS } from "../content";
import { Logo } from "../Logo";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Strip } from "./ui";

const GROUPS = [...new Set(TOOLS.map((t) => t.group))];

export function Tools({ win }: AppProps) {
  const [id, setId] = useState(win.arg ?? "claude"), asked = useRef(win.ask);
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) setId(win.arg); }
  const t = TOOLS.find((x) => x.id === id) ?? TOOLS[0];
  return (
    <div className="col tools">
      <Bar title="Toolbox" />
      <div className="kit">
        <div className="scroll peg">
          {GROUPS.map((g) => (
            <section key={g} aria-label={g}>
              <h3>{g}</h3>
              <ul>{TOOLS.filter((x) => x.group === g).map((x) => (
                <li key={x.id}><button aria-pressed={x === t} onClick={() => setId(x.id)} onDoubleClick={() => (x.app ? open(x.app) : window.open(x.href, "_blank", "noopener"))}><span className="tag"><Logo id={x.logo ?? x.id} s={60} /></span><span>{x.name}</span></button></li>
              ))}</ul>
            </section>
          ))}
        </div>
        <aside className="held" key={t.id} aria-live="polite">
          <span className="tag"><Logo id={t.logo ?? t.id} s={76} /></span>
          <h2>{t.name}</h2>
          <p>{t.line}</p>
          {t.app ? <button className="btn" onClick={() => open(t.app!)}>Open it here</button> : <a className="btn" href={t.href} target="_blank" rel="noopener noreferrer">Visit the site</a>}
          {t.made ? <Strip ids={t.made.ids} say={t.made.say} /> : null}
        </aside>
      </div>
    </div>
  );
}
