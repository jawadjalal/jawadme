"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph } from "../art";
import { EMAIL } from "../content";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Side } from "./ui";

type Msg = { me?: boolean; t: string; go?: { t: string; on: () => void } };
type Who = "jawad" | "pigeon";
const book = { t: "Pick a time", on: () => open("calendar") };

/** Everything the drawing of me can say. Facts only, and it says so when it has none. */
const ANSWERS: { ask?: string; if: RegExp; say: Msg[] }[] = [
  { ask: "What are you building?", if: /build|hypjam|working on|now|startup|company/i, say: [{ t: "Hypjam. I design it and I build it." }, { t: "Your turn. What are you building?" }] },
  { ask: "Can I hire you?", if: /hire|freelanc|avail|rate|price|cost|much|work (with|together)|project|job/i, say: [{ t: "Tell me what it is first." }, { t: "15 minutes on video. If I’m no use, you’ll know by the end of it.", go: book }] },
  { ask: "How did you get into Okara?", if: /okara|intern/i, say: [{ t: "Used the free plan for a week. Built and shipped a teardown of it in a day." }, { t: "That was the application." }] },
  { ask: "What do you use?", if: /tool|use|stack|software|figma|blender|claude/i, say: [{ t: "Agents. Claude Code, Ignaru and Capy, plus Blender when it needs a sword." }, { t: "The whole lot’s in here.", go: { t: "Open the toolbox", on: () => open("tools") } }] },
  { if: /call|meet|book|talk|chat|time|zoom|calendar/i, say: [{ t: "Good. Shortest route:", go: book }] },
  { if: /email|contact|reach|dm/i, say: [{ t: EMAIL, go: { t: "Write to me", on: () => { location.href = `mailto:${EMAIL}`; } } }] },
  { if: /menufit|app|ios|android/i, say: [{ t: "I designed the MenuFit screens. 1.5 million people eat out healthy with it.", go: { t: "See them", on: () => open("compass", "menufit") } }] },
  { if: /3d|sword|roblox|bevel|monster/i, say: [{ t: "I ran a 3D team. We made swords and monsters for Roblox games.", go: { t: "See some", on: () => open("finder", "3d") } }] },
  { if: /ads?\b|brand|campaign/i, say: [{ t: "I make ads for companies who never asked for one.", go: { t: "See the wall", on: () => open("photos") } }] },
  { if: /where|london|live|based/i, say: [{ t: "London. That’s it behind this window." }] },
  { if: /pigeon|bird|coo/i, say: [{ t: "Ask the pigeon yourself. Different chat." }] },
  { if: /^(hi|hey|hello|yo|sup|hiya|good)/i, say: [{ t: "Hey. What are you building?" }] },
  { if: /real|bot|ai\b|robot|human|fake/i, say: [{ t: "This is a script. The real me is on the call.", go: book }] },
  { if: /i['’]?m |we['’]?re |my |our /i, say: [{ t: "I want to hear about that properly.", go: book }] },
];
const LOST: Msg[] = [{ t: "This is a drawing of me, so it only knows a few things." }, { t: "The real one answers here:", go: { t: "Write to me", on: () => { location.href = `mailto:${EMAIL}`; } } }];
const COO = ["Coo.", "Coo?", "Coo coo.", "…", "Coo!", "Bread?", "Coo."];
const START: Record<Who, Msg[]> = { jawad: [{ t: "Hey. Ask me something." }], pigeon: [{ t: "Coo." }] };

export function Messages(_: AppProps) {
  const [who, setWho] = useState<Who>("jawad"), [said, setSaid] = useState(START), [typing, setTyping] = useState<Who | null>(null), [t, setT] = useState("");
  const end = useRef<HTMLDivElement>(null), coos = useRef(0), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { const b = end.current?.parentElement; if (b) b.scrollTop = b.scrollHeight; }, [said, typing, who]);
  const asked = said.jawad.filter((m) => m.me).map((m) => m.t);

  const send = async (text: string) => {
    const q = text.trim(), to = who;
    if (!q || typing) return;
    setT("");
    const add = (m: Msg) => setSaid((s) => ({ ...s, [to]: [...s[to], m] }));
    add({ me: true, t: q });
    const out = to === "pigeon" ? [{ t: COO[coos.current++ % COO.length] }] : (ANSWERS.find((a) => a.ask === q) ?? ANSWERS.find((a) => a.if.test(q)))?.say ?? LOST;
    for (const m of out) {
      setTyping(to);
      await new Promise((r) => setTimeout(r, 420 + Math.min(900, m.t.length * 13)));
      if (!alive.current) return;
      setTyping(null);
      add(m);
      await new Promise((r) => setTimeout(r, 180));
    }
  };
  return (
    <div className="app messages">
      <Side label="Chats">
        {(["jawad", "pigeon"] as const).map((w) => (
          <button key={w} className="chat" aria-current={w === who || undefined} onClick={() => setWho(w)}>
            <span className="av" data-me={w === "jawad" || undefined}><img src={w === "jawad" ? "/os/me-sm.webp" : "/ink/m-pigeon.webp"} alt="" /></span>
            <span><b>{w === "jawad" ? "Jawad" : "Pigeon"}</b><small>{said[w].at(-1)!.t}</small></span>
          </button>
        ))}
      </Side>
      <div className="col">
        <Bar title={who === "jawad" ? "Jawad" : "Pigeon"} sub={who === "jawad" ? "A script, not the real one" : "Primrose Hill"} lights={false} />
        <div className="scroll talk" aria-live="polite">
          {said[who].map((m, i, a) => (
            <p key={i} className={m.me ? "me" : "you"} data-last={a[i + 1]?.me !== m.me || undefined}><span>{m.t}</span>{m.go ? <button className="btn" onClick={m.go.on}>{m.go.t}</button> : null}</p>
          ))}
          {typing === who ? <p className="you" data-last><span className="dots" aria-label="Typing"><i /><i /><i /></span></p> : null}
          <div ref={end} />
        </div>
        {who === "jawad" ? <div className="asks">{ANSWERS.filter((a) => a.ask && !asked.includes(a.ask)).map((a) => <button key={a.ask} className="btn" onClick={() => send(a.ask!)}>{a.ask}</button>)}</div> : null}
        <form className="say" onSubmit={(e) => { e.preventDefault(); send(t); }}>
          <input value={t} onChange={(e) => setT(e.target.value)} placeholder={who === "jawad" ? "Message" : "Coo"} aria-label="Message" maxLength={200} />
          <button aria-label="Send" disabled={!t.trim()}><Glyph n="send" s={15} w={1.8} /></button>
        </form>
      </div>
    </div>
  );
}
