"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph } from "../art";
import { EMAIL, JOBS, TOOLS, fileById } from "../content";
import { Logo } from "../Logo";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Side, Strip } from "./ui";

/** `card` is one of JOBS, sent as a link; `tools` and `pics` are things you can press. */
type Msg = { me?: boolean; t: string; go?: { t: string; on: () => void }; card?: string; tools?: string[]; pics?: string[] };
type Who = "jawad" | "pigeon";
const book = { t: "Pick a time", on: () => open("calendar") };

/** Everything the drawing of me can say. Facts only, and it says so when it has none. */
/** The first one that fits answers, so what somebody says about their own work comes before the words in it. */
const ANSWERS: { ask?: string; if: RegExp; say: Msg[] }[] = [
  { ask: "What are you building?", if: /\b(are|r) (you|u) (building|working on|making|up to)\b|\bhypjam\b|your (startup|company)/i, say: [{ t: "Hypjam. I design it and I build it.", card: "hypjam" }, { t: "Your turn. What are you building?" }] },
  { if: /\b(price|pricing|cost|costs|charge|rate|rates|budget|fee|expensive|how much)\b/i, say: [{ t: "It depends what it is, so I won’t guess in a chat." }, { t: "Tell me about it on a call instead.", go: book }] },
  { ask: "Can I hire you?", if: /\b(hire|hiring|freelance|available|availability|work (with|together|for)|commission|help me|need (a|an|some))\b/i, say: [{ t: "Tell me what it is first." }, { t: "15 minutes on video. If I’m no use, you’ll know by the end of it.", go: book }] },
  { if: /\b(i['’]?m|i am|we['’]?re|we are) (building|making|working|starting|launching|stuck|trying|a|an|the)\b|\b(my|our) (app|startup|company|site|website|product|brand|team|business|idea|game)\b/i, say: [{ t: "That’s the bit I want to hear about properly." }, { t: "Write it in the calendar, on the left, then pick a time.", go: book }] },
  { ask: "How did you get into Okara?", if: /\bokara\b|\bintern/i, say: [{ t: "Used the free plan for a week. Built and shipped a teardown of it in a day." }, { t: "That was the application.", card: "okara" }] },
  { ask: "What do you use?", if: /\b(tools?|use|stack|software|figma|blender|claude|ignaru|capy|agents?)\b/i, say: [{ t: "Agents. Claude Code, Ignaru and Capy, plus Blender when it needs a sword.", tools: ["claude", "ignaru", "capy", "blender"] }, { t: "The whole lot’s in here.", go: { t: "Open the toolbox", on: () => open("tools") } }] },
  { if: /\b(call|meet|meeting|book|zoom|calendar|speak)\b/i, say: [{ t: "Good. Shortest route:", go: book }] },
  { if: /\b(email|mail|contact|reach|dm)\b/i, say: [{ t: EMAIL, go: { t: "Write to me", on: () => { location.href = `mailto:${EMAIL}`; } } }] },
  { if: /\b(menufit|apps?|ios|android|screens?)\b/i, say: [{ t: "I designed the MenuFit screens. 1.5 million people eat out healthy with it.", card: "menufit", go: { t: "See them", on: () => open("compass", "menufit") } }] },
  { if: /\b(inkshade|games?)\b/i, say: [{ t: "I’m making one for Roblox. It’s called Inkshade, and it plays in your browser.", go: { t: "See it", on: () => open("inkshade") } }] },
  { if: /\b(3d|swords?|roblox|bevel|monsters?)\b/i, say: [{ t: "I ran a 3D team. We made swords and monsters for Roblox games.", pics: ["cosmos-lantern", "blade-ball", "cosmos-scythe"], go: { t: "See some", on: () => open("finder", "3d") } }] },
  { if: /\b(sites?|websites?|landing|pages?)\b/i, say: [{ t: "Plenty. You’re in one.", pics: ["site-splittingpoint", "site-mercy", "site-hyperspell"], go: { t: "See the others", on: () => open("compass") } }] },
  { if: /\b(ads?|brands?|campaigns?|posters?|logos?|design)\b/i, say: [{ t: "I make ads for companies who never asked for one.", pics: ["jam-books", "posthog-n13-ad1", "boat-hire"], go: { t: "See the wall", on: () => open("photos") } }] },
  { if: /\b(work|portfolio|projects?|done|made|show me)\b/i, say: [{ t: "It’s all on one wall.", pics: ["brick-camera", "jam-books", "cosmos-lantern"], go: { t: "See the wall", on: () => open("photos") } }] },
  { if: /\b(where|london|live|based)\b/i, say: [{ t: "London. That’s it behind this window." }] },
  { if: /\b(pigeon|bird|coo)\b/i, say: [{ t: "Ask the pigeon yourself. Different chat." }] },
  { if: /\b(real|bot|ai|robot|human|fake)\b/i, say: [{ t: "This is a script. The real me is on the call.", go: book }] },
  { if: /\bwho\b|about you/i, say: [{ t: "I’m Jawad. I make ads, websites, apps and 3D, in London.", go: { t: "The longer version", on: () => open("notes", "hello") } }] },
  { if: /^(hi|hey|hello|yo|sup|hiya|good)\b/i, say: [{ t: "Hey. What are you building?" }] },
  { if: /^(thanks|thank you|thx|cheers|ok|okay|cool|nice)\b/i, say: [{ t: "Any time." }] },
];
const LOST: Msg[] = [{ t: "This is a drawing of me, so it only knows a few things." }, { t: "The real one answers here:", go: { t: "Write to me", on: () => { location.href = `mailto:${EMAIL}`; } } }];
const COO = ["Coo.", "Coo?", "Coo coo.", "…", "Coo!", "Bread?", "Coo."];
const START: Record<Who, Msg[]> = { jawad: [{ t: "Hey, I’m Jawad. I design it, then I build it." }, { t: "Ask me something." }], pigeon: [{ t: "Coo." }] };

function Card({ id }: { id: string }) {
  const j = JOBS.find((x) => x.logo === id)!, f = fileById(j.pic);
  return <a className="card" href={j.href} target="_blank" rel="noopener noreferrer"><img src={f?.sm ?? "/os/okara.webp"} alt="" /><Logo id={id} s={32} /><b>{j.co}</b><small>{j.href.replace("https://", "")}</small></a>;
}

/** The chat is still there if the window is closed and opened again. */
let kept = START;

export function Messages(_: AppProps) {
  const [who, setWho] = useState<Who>("jawad"), [said, setSaid] = useState(kept), [typing, setTyping] = useState<Who | null>(null), [t, setT] = useState("");
  const end = useRef<HTMLDivElement>(null), coos = useRef(0), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { const b = end.current?.parentElement; if (b) b.scrollTop = b.scrollHeight; }, [said, typing, who]);
  useEffect(() => { kept = said; }, [said]);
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
            <div key={i} className={m.me ? "m me" : "m you"} data-last={a[i + 1]?.me !== m.me || undefined}><span>{m.t}</span>{m.card ? <Card id={m.card} /> : null}{m.pics ? <Strip ids={m.pics} /> : null}{m.tools ? <div className="kits">{m.tools.map((id) => <button key={id} aria-label={TOOLS.find((x) => x.id === id)!.name} title={TOOLS.find((x) => x.id === id)!.name} onClick={() => open("tools", id)}><Logo id={id} s={44} /></button>)}</div> : null}{m.go ? <button className="btn" onClick={m.go.on}>{m.go.t}</button> : null}</div>
          ))}
          {typing === who ? <div className="m you" data-last><span className="dots" aria-label="Typing"><i /><i /><i /></span></div> : null}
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
