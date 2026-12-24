"use client";

// The question on the way in. "Book a call" doesn't open a second thing: this window grows into the calendar.

import { useEffect, useRef, useState } from "react";
import { loadCal } from "@/components/cal";
import { track } from "@/lib/track";
import { Face } from "../art";
import { nextFree } from "../free";
import { close, morph, rect } from "../store";
import type { AppProps } from "../Desktop";

export function Alert({ win, booking, phone }: AppProps) {
  const [no, setNo] = useState<"" | "drawing" | "yes">(""), [free, setFree] = useState<string | null>(null), box = useRef<HTMLDivElement>(null), lost = win.arg === "lost";
  useEffect(() => { setFree(nextFree(booking, new Date())); }, [booking]);

  const book = () => {
    track("book_open", { src: "alert" });
    const f = box.current?.querySelector("[data-face]"), o = box.current?.closest(".win");
    if (phone || !f || !o) return morph(win.id, "calendar");
    // where the photo sits when nothing is tilting it
    (f.parentElement as HTMLElement).style.transform = "none";
    const a = rect(f), b = rect(o);
    morph(win.id, "calendar", { x: a.x - b.x, y: a.y - b.y, w: a.w, h: a.h });
  };
  const write = () => { track("mail_open", { src: "alert" }); morph(win.id, "mail"); };
  const refuse = () => {
    if (no) return;
    setNo("drawing");
    setTimeout(() => setNo("yes"), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
  };
  // the photo turns a little towards whatever is pointing at it
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(".tilt");
    if (!el || phone || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const go = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.x - r.width / 2) / innerWidth, y = (e.clientY - r.y - r.height / 2) / innerHeight;
      el.style.transform = `perspective(500px) rotateY(${(x * 34).toFixed(2)}deg) rotateX(${(-y * 34).toFixed(2)}deg)`;
    };
    addEventListener("pointermove", go, { passive: true });
    return () => removeEventListener("pointermove", go);
  }, [phone, no]);

  if (lost) return (
    <div className="alert" data-drag ref={box}>
      <img className="inked" src="/ink/m-pigeon.webp" alt="" width={112} height={112} />
      <h1>This page is gone.</h1>
      <p>I blame the pigeon.</p>
      <div><button className="btn big" onClick={() => close(win.id)}>Look round</button><button className="btn pri big" onClick={book}><span>Book a call</span></button></div>
    </div>
  );
  return (
    <div className="alert" data-drag data-no={no === "yes" || undefined} ref={box}>
      <span className="tilt"><Face s={112} /><span className="ic badge"><img src="/os/icons/calendar.webp" alt="" width={48} height={48} /><b className="date">15</b></span></span>
      {no === "yes" ? <h1>Fair. Have a look round first.</h1> : (
        <>
          <h1>“Jawad” would like to access your ambition.</h1>
          <p>Jawad designs and builds things in London, and wants 15 minutes to hear what you’re building.</p>
        </>
      )}
      <div className="ways">
        <a className="btn big" href="/message" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); write(); }}><span>Send a message</span></a>
        <a className="btn pri big" href="/contact" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); book(); }} onPointerEnter={() => loadCal()("init", "warm", { origin: "https://cal.com" })}><span>Book a call</span></a>
        {no === "yes" ? <button className="btn no" onClick={() => close(win.id)}>Look round</button> : (
          <button className="btn no" onClick={refuse} data-off={no || undefined}>
            <span>Don’t Allow</span>
            {no ? <svg className="cross" viewBox="0 0 150 38" preserveAspectRatio="none" fill="none" aria-hidden="true"><path pathLength={1} d="M10 21 138 9 14 27 142 15 20 32 136 23 40 33 128 29" /></svg> : null}
          </button>
        )}
      </div>
      <small>{free ? `Next free ${free}` : "\u00a0"}</small>
    </div>
  );
}
