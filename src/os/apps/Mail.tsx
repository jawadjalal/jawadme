"use client";

// A new message, to him. It goes through the site's own /api/contact, so nobody needs a mail program set up.

import { useRef, useState } from "react";
import { validateContactEmail } from "@/lib/contact-email";
import { track } from "@/lib/track";
import type { AppProps } from "../Desktop";
import { EMAIL, REASONS, type Reason } from "../content";
import { icon } from "../registry";
import { open } from "../store";
import { Bar, Picks } from "./ui";

// what has been typed stays while the page is open, as a draft would
const draft = { from: "", name: "", text: "", why: "chat" as Reason };

export function Mail({ win }: AppProps) {
  const [d, setD] = useState(() => { if (win.arg) draft.text = win.arg; return { ...draft }; }), [state, setState] = useState<"" | "sending" | "sent" | "failed" | "busy">(""), asked = useRef(win.ask);
  const put = (p: Partial<typeof draft>) => { Object.assign(draft, p); setD({ ...draft }); };
  const reason = REASONS.find((r) => r.id === d.why)!;
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) { put({ text: win.arg }); setState(""); } }

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const company = new FormData(e.currentTarget).get("company");
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: d.name, email: d.from, message: `About: ${reason.name}\n\n${d.text}`, company }) });
      if (!res.ok) return setState(res.status === 429 ? "busy" : "failed");
      track("message_sent", { why: d.why });
      put({ text: "" });
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  if (state === "sent") return (
    <div className="col mail">
      <Bar title="Sent" />
      <div className="sent" role="status">
        <img src={icon("mail")} alt="" width={96} height={96} />
        <h2>It’s in my inbox.</h2>
        <p>I’ll answer at {d.from}.</p>
        <div><button className="btn big" onClick={() => setState("")}>Write another</button><button className="btn pri big" onClick={() => { track("book_open", { src: "mail" }); open("calendar"); }}><span>Book a call</span></button></div>
      </div>
    </div>
  );

  return (
    <form className="col mail" onSubmit={send} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.requestSubmit(); }}>
      <Bar title="New message" right={<button className="btn pri" type="submit" disabled={state === "sending"}><span>{state === "sending" ? "Sending" : "Send"}</span></button>} />
      <span className="stamp" aria-hidden="true"><img src="/ink/m-pigeon.webp" alt="" /></span>
      <div className="line to"><span>To</span><b>Jawad</b><small>{EMAIL}</small></div>
      <label className="line">
        <span>From</span>
        <input
          ref={validateContactEmail}
          type="email"
          required
          value={d.from}
          onChange={(e) => {
            validateContactEmail(e.currentTarget);
            put({ from: e.target.value });
          }}
          placeholder="you@yours.com"
          autoComplete="email"
          maxLength={160}
        />
      </label>
      <label className="line"><span>Name</span><input required value={d.name} onChange={(e) => put({ name: e.target.value })} placeholder="Your name" autoComplete="name" maxLength={80} /></label>
      <div className="line"><span>About</span><Picks label="What it’s about" items={REASONS} value={d.why} set={(why) => put({ why })} /></div>
      <textarea required value={d.text} onChange={(e) => put({ text: e.target.value })} placeholder={reason.ask} aria-label="Message" maxLength={3900} />
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state === "failed" || state === "busy" ? (
        <footer className="cap"><p role="alert">{state === "busy" ? "That’s a lot in a row. Try again in ten minutes." : <>That didn’t send. Your words are still here, or email <a href={`mailto:${EMAIL}?body=${encodeURIComponent(d.text)}`}>{EMAIL}</a>.</>}</p></footer>
      ) : null}
    </form>
  );
}
