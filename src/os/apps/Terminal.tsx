"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FILES, FOLDERS, JOBS, KIND, PHONE, EMAIL, SITE_LIST } from "../content";
import { Logo } from "../Logo";
import { APPS, isApp, type AppId } from "../registry";
import { close, get, open, set } from "../store";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

type Line = { q?: string; a?: ReactNode };
const VERBS = ["Sketching", "Sharpening", "Rubbing out", "Cross-hatching", "Feeding the pigeon"];
const HELP = [["what do you do", "the short version"], ["ls", "what’s on this machine"], ["cd ads", "open a folder"], ["cat contact.txt", "how to reach me"], ["open photos", "or any other app"], ["rain", "make it rain on London"], ["night", "turn the sun off"], ["book", "15 minutes with me"], ["clear", "a clean sheet"]];

function answer(q: string): ReactNode | (() => ReactNode) {
  const s = q.toLowerCase().replace(/^\//, "").trim(), [cmd, ...rest] = s.split(/\s+/), arg = rest.join(" ");
  const app = (Object.keys(APPS) as AppId[]).find((a) => APPS[a].line && (a === arg || APPS[a].name.toLowerCase() === arg || (arg && APPS[a].name.toLowerCase().startsWith(arg))));
  if (/^(help|\?)$/.test(cmd)) return <dl>{HELP.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  if (cmd === "ls") {
    const dir = FOLDERS.find((f) => f.id === arg.replace(/\/$/, "") || f.name.toLowerCase() === arg.replace(/\/$/, ""));
    if (dir) return (dir.id === "sites" ? SITE_LIST.map((x) => x.name) : FILES.filter((f) => f.folder === dir.id).map((f) => f.name)).join("\n") || "Nothing in there.";
    return `${FOLDERS.map((f) => `${f.id}/`).join("  ")}\nabout.txt  contact.txt  kind-words.txt  resume.pdf`;
  }
  if (cmd === "cat" || (cmd === "open" && /\.(txt|pdf)$/.test(arg))) {
    if (/about/.test(arg)) return "I design it, then I build it. Ads, websites, apps and 3D, from London.";
    if (/contact/.test(arg)) return `${PHONE}\n${EMAIL}\nOr type book.`;
    if (/kind/.test(arg)) return KIND.slice(0, 5).map(([at, , , words]) => `${words}  (@${at})`).join("\n");
    if (/resume|cv/.test(arg)) return () => { open("resume"); return "Opened the resume."; };
    return arg ? `cat: ${arg}: No such file` : "cat what?";
  }
  if (cmd === "cd") {
    const dir = FOLDERS.find((f) => f.id === arg.replace(/\/$/, "") || f.name.toLowerCase() === arg.replace(/\/$/, ""));
    if (dir) return () => { open("finder", dir.id); return `Opened ${dir.name} in Finder.`; };
  }
  if (/^(open|cd|start)$/.test(cmd)) return app ? () => { open(app); return `Opened ${APPS[app].name}.`; } : arg ? `There’s no ${arg} on here. Try photos, notes or blender.` : "Open what?";
  if (isApp(cmd) && !rest.length && APPS[cmd].line) return () => { open(cmd); return `Opened ${APPS[cmd].name}.`; };
  if (cmd === "rain") return () => { const r = !get().rain; set({ rain: r }); return r ? "Raining on London. Say it again to stop." : "Dry again."; };
  if (/^(night|dark)$/.test(cmd)) return () => { set({ theme: "night" }); return "Sun’s off."; };
  if (/^(day|light)$/.test(cmd)) return () => { set({ theme: "day" }); return "Sun’s on."; };
  if (/book|call|meet|hire/.test(s)) return () => { open("calendar"); return "Calendar’s open. Finish the sentence, pick a time."; };
  if (cmd === "sudo") return "You’re already on my computer. How much more do you want?";
  if (cmd === "rm") return "No. That’s the whole portfolio.";
  if (cmd === "coo") return "Coo.";
  if (cmd === "pwd") return "/London/Primrose Hill";
  if (cmd === "date") return new Date().toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "full", timeStyle: "short" });
  if (cmd === "echo") return q.slice(5) || " ";
  if (cmd === "whoami") return "Someone ambitious, I hope.";
  if (/what do you do|who are you|about|jawad|who is/.test(s)) return "I design it, then I build it. Ads, websites, apps and 3D, from London.";
  if (/cv|resume/.test(s)) return () => { open("resume"); return "Opened the resume."; };
  if (/work|experience|job/.test(s)) return JOBS.map((j) => `${j.co}, ${j.role.toLowerCase()}`).join("\n");
  if (/^(hi|hey|hello|yo)$/.test(cmd)) return "Hey. What are you building?";
  if (/make|build|fix|write|create|design|code/.test(s)) return "I’d love to, but I’m a drawing. The person who drew me does this for real. Type book.";
  return "I’m a drawing of Claude Code, so I only know a few tricks. Type help to see them.";
}

/** What it was asked before you got here, and the one thing on the list that is still open. */
const JOB = ["Draw London from Primrose Hill", "Draw every icon in ink", "Teach a pigeon to land on windows", "Put the serif fonts in the trash"];
const FIRST: Line[] = [
  { q: "build jawadjalal.com" },
  { a: (
    <ul className="todo">
      {JOB.map((j, i) => <li key={j} style={{ "--i": i } as React.CSSProperties}><i />{j}</li>)}
      <li data-open style={{ "--i": JOB.length } as React.CSSProperties}><i /><button className="u" onClick={() => open("calendar")}>Get someone ambitious to book a call</button></li>
    </ul>
  ) },
];

export function Terminal({ win }: AppProps) {
  const [log, setLog] = useState<Line[]>(FIRST), [t, setT] = useState(""), [busy, setBusy] = useState<string | null>(null), past = useRef<string[]>([]), up = useRef(0);
  const input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log, busy]);
  const run = async (q: string) => {
    if (!q.trim() || busy) return;
    past.current.unshift(q); up.current = 0; setT("");
    if (/^\/?clear$/i.test(q.trim())) return setLog([]);
    if (/^\/?(exit|quit)$/i.test(q.trim())) return close(win.id);
    setLog((l) => [...l, { q }]);
    setBusy(VERBS[past.current.length % VERBS.length]);
    await new Promise((r) => setTimeout(r, 620));
    const a = answer(q.trim());
    setBusy(null);
    setLog((l) => [...l, { a: typeof a === "function" ? a() : a }]);
  };
  return (
    <div className="col term" onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }); }}>
      <Bar title="Claude Code" />
      <div className="scroll" ref={box} aria-live="polite">
        <div className="hello"><Logo id="claude" s={52} /><p><b>Welcome to Claude Code</b><br />A drawing of it. Most of this website was built with the real one.</p></div>
        {log.map((l, i) => l.q !== undefined ? <p key={i} className="q">{l.q}</p> : <div key={i} className="a">{l.a}</div>)}
        {busy ? <p className="busy"><i />{busy}…</p> : null}
        <form onSubmit={(e) => { e.preventDefault(); run(t); }}>
          <input
            ref={input} value={t} onChange={(e) => setT(e.target.value)} aria-label="Type a command" placeholder="Try help" spellCheck={false} autoCapitalize="off" autoComplete="off"
            onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); up.current = Math.max(0, Math.min(past.current.length, up.current + (e.key === "ArrowUp" ? 1 : -1))); setT(past.current[up.current - 1] ?? ""); } }}
          />
        </form>
      </div>
    </div>
  );
}
