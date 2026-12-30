"use client";

// The two things that come down over everything: the search, and the control centre.

import { useEffect, useMemo, useRef, useState } from "react";
import { Glyph, type GlyphName } from "./art";
import { FILES, LINKS, SITE_LIST, TOOLS } from "./content";
import { APPS, icon, type AppId } from "./registry";
import { open, set, useOS, type Theme } from "./store";
import { clock, edges } from "./sun";

type Hit = { t: string; s: string; pic: string; go: () => void; words: string; shot?: boolean };

const away = (href: string) => () => window.open(href, "_blank", "noopener");
const MORE: Partial<Record<AppId, string>> = { resume: "cv hire job experience pdf download", blender: "cube sword mug 3d", notes: "about me who jobs okara", photos: "work ads portfolio", compass: "browser websites", studio: "games studio browser rpg", claude: "terminal", booth: "camera photo", settings: "night dark rain", trash: "bin old", mail: "email message write contact hire" };
const ALL: () => Hit[] = () => [
  { t: "Book a call", s: "15 minutes, on video", pic: icon("calendar"), go: () => open("calendar"), words: "book call meet hire talk contact chat calendar cal time" },
  ...(Object.keys(APPS) as AppId[]).filter((a) => APPS[a].line).map((a) => ({ t: APPS[a].name, s: APPS[a].line, pic: icon(a), go: () => open(a), words: `${APPS[a].name} ${APPS[a].line} ${MORE[a] ?? ""}` })),
  { t: "Powerless", s: "Play my browser RPG", pic: "/work/powerless/keeper-sm.webp", shot: true, go: () => open("studio", "games"), words: "powerless world one keeper rpg" },
  { t: "Magnitude", s: "An incremental RPG", pic: icon("studio"), go: () => open("studio", "games"), words: "magnitude incremental game mote" },
  { t: "Bevel", s: "Work by my 3D team", pic: "/work/d/bevel-cathedral-sm.webp", shot: true, go: () => open("studio", "bevel"), words: "bevel 3d team roblox art" },
  { t: "My Roblox art", s: "Blade Ball, Fish It! and Cosmos Models", pic: "/work/d/fish-it-sm.webp", shot: true, go: () => open("studio", "art"), words: "roblox blade ball fish it cosmos models" },
  ...SITE_LIST.map((x) => ({ t: x.name, s: x.line, pic: x.shot, shot: true, go: () => open("compass", x.id), words: `${x.name} site website ${x.line}` })),
  ...TOOLS.filter((x) => !x.app).map((x) => ({ t: x.name, s: x.line, pic: `/os/logos/${x.logo ?? x.id}.webp`, go: () => open("tools", x.id), words: `${x.name} tool ${x.group}` })),
  ...(Object.keys(LINKS) as (keyof typeof LINKS)[]).map((k) => ({ t: { x: "X", github: "GitHub", linkedin: "LinkedIn", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" }[k], s: LINKS[k].replace("https://", "").replace("www.", ""), pic: icon("compass"), go: away(LINKS[k]), words: `${k} social twitter follow` })),
  ...FILES.filter((f) => !SITE_LIST.some((x) => f.id === `site-${x.id}`)).map((f) => ({ t: f.name, s: f.line, pic: f.sm, shot: true, go: () => open("preview", f.id, f.name), words: `${f.name} ${f.line} ${f.folder} ${f.alt}` })),
];

/** "12 * 4" and friends. Only sums, worked out by hand so nothing typed here is ever run. */
export function sum(q: string): number | null {
  const s = q.replace(/\s|,/g, "").replace(/x|×/gi, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/()]+$/.test(s) || !/\d[+\-*/]/.test(s)) return null;
  let i = 0;
  const atom = (): number => {
    if (s[i] === "-") { i++; return -atom(); }
    if (s[i] === "(") { i++; const v = add(); if (s[i++] !== ")") throw 0; return v; }
    const m = /^\d*\.?\d+|^\d+\./.exec(s.slice(i));
    if (!m) throw 0;
    i += m[0].length;
    return +m[0];
  };
  const mul = (): number => { let v = atom(); while (s[i] === "*" || s[i] === "/") v = s[i++] === "*" ? v * atom() : v / atom(); return v; };
  const add = (): number => { let v = mul(); while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + mul() : v - mul(); return v; };
  try { const v = add(); return i === s.length && Number.isFinite(v) ? +v.toFixed(8) : null; } catch { return null; }
}

export function Spotlight() {
  const [q, setQ] = useState(""), [at, setAt] = useState(0), all = useMemo(ALL, []), list = useRef<HTMLUListElement>(null);
  const hits = useMemo(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return all.slice(0, 6);
    const rank = (h: Hit) => { const t = h.t.toLowerCase(); return t.startsWith(words[0]) ? 0 : t.includes(words[0]) ? 1 : 2; };
    return all.filter((h) => words.every((w) => `${h.t} ${h.words}`.toLowerCase().includes(w))).sort((a, b) => rank(a) - rank(b)).slice(0, 7);
  }, [q, all]);
  const n = sum(q);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [at]);
  const run = (h?: Hit) => { set({ panel: null }); h?.go(); };
  return (
    <div className="spot" role="dialog" aria-label="Search">
      <label>
        <Glyph n="search" s={22} />
        <input
          autoFocus value={q} placeholder="Search" aria-label="Search" spellCheck={false} role="combobox" aria-expanded="true" aria-controls="hits" aria-activedescendant={hits[at] ? `hit${at}` : undefined}
          onChange={(e) => { setQ(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(hits.length - 1, a + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(0, a - 1)); }
            if (e.key === "Enter") run(hits[at]);
          }}
        />
      </label>
      {n !== null ? <p className="sum">{q.trim()} = <b>{n.toLocaleString("en-GB", { maximumFractionDigits: 8 })}</b></p> : null}
      <ul ref={list} id="hits" role="listbox" aria-label="Results">
        {hits.map((h, i) => (
          <li key={h.t + h.s} id={`hit${i}`} role="option" aria-selected={i === at} onPointerMove={() => at !== i && setAt(i)} onClick={() => run(h)}>
            <img src={h.pic} alt="" data-shot={h.shot || undefined} /><b>{h.t}</b><span>{h.s}</span>
          </li>
        ))}
        {!hits.length && n === null ? <li className="none">Nothing called that. <button onClick={() => run({ go: () => open("messages") } as Hit)}>Ask me instead</button></li> : null}
      </ul>
    </div>
  );
}

const MODES: { id: Theme; t: string; g: GlyphName }[] = [{ id: "day", t: "Day", g: "sun" }, { id: "night", t: "Night", g: "moon" }, { id: "auto", t: "London", g: "cloud" }];

export function Control({ hour, ahead, raining }: { hour: number; ahead: number; raining: boolean }) {
  const theme = useOS((s) => s.theme), own = useOS((s) => s.hour), dock = useOS((s) => s.dock), drift = useOS((s) => s.drift);
  const { up, down } = edges(ahead);
  return (
    <div className="control panel" role="dialog" aria-label="Control centre">
      <div className="modes" role="radiogroup" aria-label="Day or night">
        {MODES.map((m) => (
          <button key={m.id} role="radio" aria-checked={theme === m.id} onClick={() => set({ theme: m.id, hour: m.id === "auto" ? null : own })}><Glyph n={m.g} s={20} />{m.t}</button>
        ))}
      </div>
      <label className="time">
        <span><b>{clock(hour)}</b>{theme !== "auto" ? `Always ${theme}` : own === null ? "Now, in London" : `Sun up ${clock(up)}, down ${clock(down)}`}</span>
        <input type="range" className="range" min={0} max={23.75} step={0.25} value={hour} style={{ "--v": `${(hour / 23.75) * 100}%` } as React.CSSProperties} aria-label="Hour in London" aria-valuetext={clock(hour)} onChange={(e) => set({ hour: +e.target.value, theme: "auto" })} />
      </label>
      <div className="pair">
        <button aria-pressed={raining} onClick={() => set({ rain: !raining })}><Glyph n="rain" s={20} />Rain</button>
        <button aria-pressed={drift} onClick={() => set({ drift: !drift })}><Glyph n="cloud" s={20} />Clouds</button>
      </div>
      <label className="time">
        <span>Dock</span>
        <input type="range" className="range" min={40} max={76} step={1} value={dock} style={{ "--v": `${((dock - 40) / 36) * 100}%` } as React.CSSProperties} aria-label="Dock size" onChange={(e) => set({ dock: +e.target.value })} />
      </label>
    </div>
  );
}
