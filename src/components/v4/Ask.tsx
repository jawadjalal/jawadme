"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { drag, membrane, type Membrane } from "./membrane";
import { LINKS } from "./work";

type Kind = "project" | "design role" | "growth role";
const KINDS: Kind[] = ["project", "design role", "growth role"];

export type PieceDrop = { id: string; title: string; thumb: string; x?: number; y?: number; via: "drag" | "button" };

type Status = "idle" | "sending" | "sent" | "offline" | "error";

function srcOf() {
  try {
    const q = new URLSearchParams(location.search).get("src");
    if (q) sessionStorage.setItem("src", q.slice(0, 60));
    return sessionStorage.getItem("src") ?? "";
  } catch {
    return "";
  }
}

export function Ask() {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const mem = useRef<Membrane | null>(null);
  const text = useRef<HTMLTextAreaElement>(null);
  const focused = useRef(false);

  const [piece, setPiece] = useState<PieceDrop | null>(null);
  const [kind, setKind] = useState<Kind>("project");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);
  const [space, setSpace] = useState(0);

  const [hidden, setHidden] = useState(false);
  const [dragging, setDragging] = useState(false);

  // The ask sits on the first screen until it scrolls away, then docks to the
  // bottom of the screen so it is never out of reach.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => {
      const past = !en.isIntersecting && en.boundingClientRect.top < 0;
      if (past) setSpace(el.offsetHeight);
      setDocked(past);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The docked ask steps aside while a live piece is under it, so the piece can be used.
  useEffect(() => {
    const lives = Array.from(document.querySelectorAll<HTMLElement>(".live"));
    if (!lives.length) return;
    const on = new Set<Element>();
    let io: IntersectionObserver | null = null;
    const make = () => {
      io?.disconnect();
      on.clear();
      io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) en.isIntersecting ? on.add(en.target) : on.delete(en.target);
          setHidden(on.size > 0);
        },
        { rootMargin: `-${Math.max(0, innerHeight - 150)}px 0px 0px 0px` },
      );
      lives.forEach((l) => io!.observe(l));
    };
    make();
    addEventListener("resize", make);
    return () => {
      io?.disconnect();
      removeEventListener("resize", make);
    };
  }, []);

  // The membrane follows the box's size.
  useEffect(() => {
    const el = box.current;
    const p = path.current;
    if (!el || !p) return;
    const m = membrane(p, el, 6);
    mem.current = m;
    const ro = new ResizeObserver(() => m.resize(el.offsetWidth, el.offsetHeight));
    ro.observe(el);
    m.resize(el.offsetWidth, el.offsetHeight);
    return () => {
      ro.disconnect();
      m.destroy();
    };
  }, []);

  // Tiles tell the ask when a piece is dragged and when one lands.
  useEffect(() => {
    const onDrag = (e: Event) => {
      mem.current?.wake();
      setArmed(Boolean((e as CustomEvent<{ over: boolean }>).detail?.over));
      setDragging(drag.active);
    };
    const onPiece = (e: Event) => {
      const d = (e as CustomEvent<PieceDrop>).detail;
      setArmed(false);
      setPiece(d);
      setOpen(true);
      mem.current?.hit(d.x, d.y);
      track("ask_piece", { piece: d.id, via: d.via });
      requestAnimationFrame(() => text.current?.focus({ preventScroll: true }));
    };
    const onIncoming = () => setHidden(false);
    window.addEventListener("v4:incoming", onIncoming);
    window.addEventListener("v4:drag", onDrag);
    window.addEventListener("v4:piece", onPiece);
    return () => {
      window.removeEventListener("v4:incoming", onIncoming);
      window.removeEventListener("v4:drag", onDrag);
      window.removeEventListener("v4:piece", onPiece);
    };
  }, []);

  // The piece in view names itself in the hint, so the ask always says what it can take.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-piece]"));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) if (en.isIntersecting) setNear(en.target.getAttribute("data-title"));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const company = (new FormData(e.currentTarget).get("company") as string) ?? "";
    setStatus("sending");
    const src = srcOf();
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, message, type: kind, piece: piece?.id ?? "", src, company }),
      });
      if (res.ok) {
        setStatus("sent");
        track("enquiry_sent", { type: kind, piece: piece?.id ?? "none", src: src || "direct" });
        mem.current?.hit();
      } else {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus(j.error === "not_configured" ? "offline" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  const ready = message.trim().length > 0;
  const role = kind !== "project";
  const hint = armed ? "let go" : near ? `drag ${near} in here` : "drag any piece in here";
  const cal = `${LINKS.cal}?metadata[src]=${encodeURIComponent("site-" + kind.replace(" ", "-"))}`;

  return (
    <div ref={wrap} className="ask-wrap" style={docked ? { minHeight: space } : undefined}>
    <div className={"ask" + (open ? " is-open" : "") + (armed ? " is-armed" : "") + (docked ? " is-docked" : "") + (docked && hidden && !open && !dragging ? " is-away" : "")} data-ask>
      <div className="ask-box" ref={box}>
        <svg className="ask-skin" aria-hidden="true">
          <path ref={path} />
        </svg>
        {status === "sent" ? (
          <div className="ask-done" role="status">
            <p className="ask-done-big">sent. it&apos;s in my inbox.</p>
            <p>
              want to talk sooner? <a href={cal} target="_blank" rel="noreferrer" onClick={() => track("call_open", { type: kind })}>book 15 minutes</a>
              {role ? (
                <>
                  , or read <a href={LINKS.cv} target="_blank" rel="noreferrer">my cv</a>
                </>
              ) : null}
              .
            </p>
          </div>
        ) : (
          <form onSubmit={send} className="ask-form">
            <div className="ask-slot" data-ask-slot>
              {piece ? (
                <span className="ask-token" key={piece.id + (piece.x ?? 0)}>
                  <img src={piece.thumb} alt="" width={32} height={18} />
                  <span>about {piece.title}</span>
                  <button type="button" aria-label={`remove ${piece.title}`} onClick={() => setPiece(null)}>
                    &times;
                  </button>
                </span>
              ) : (
                <span className="ask-hint" aria-hidden="true">{hint}</span>
              )}
            </div>
            <label className="sr" htmlFor="ask-msg">
              tell me what you&apos;re making, or what you&apos;re hiring for
            </label>
            <textarea
              id="ask-msg"
              ref={text}
              rows={2}
              maxLength={4000}
              value={message}
              placeholder="tell me what you're making, or hiring for"
              onChange={(e) => setMessage(e.target.value)}
              onFocus={() => {
                setOpen(true);
                if (!focused.current) {
                  focused.current = true;
                  track("ask_focus", { piece: piece?.id ?? "none" });
                }
              }}
            />
            <fieldset className="ask-kinds">
              <legend className="sr">this is a</legend>
              {KINDS.map((k) => (
                <label key={k} className={k === kind ? "on" : ""}>
                  <input type="radio" name="kind" value={k} checked={k === kind} onChange={() => setKind(k)} />
                  {k}
                </label>
              ))}
            </fieldset>
            <div className={"ask-who" + (ready ? " show" : "")}>
              <label className="sr" htmlFor="ask-name">your name</label>
              <input id="ask-name" required maxLength={80} placeholder="your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <label className="sr" htmlFor="ask-email">your email</label>
              <input id="ask-email" required type="email" maxLength={160} placeholder="your email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button type="submit" className="ink" disabled={status === "sending"}>
                {status === "sending" ? "sending" : "send"}
              </button>
            </div>
            {status === "offline" || status === "error" ? (
              <p className="ask-err" role="alert">
                that didn&apos;t send. mail me at <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>.
              </p>
            ) : null}
          </form>
        )}
      </div>
      <button type="button" className="ask-close" onClick={() => setOpen(false)}>
        close
      </button>
    </div>
    </div>
  );
}
