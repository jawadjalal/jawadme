"use client";

// The question on the way in. "Book a call" doesn't open a second thing: this window grows into the calendar.
// On a phone it is a notification instead: it drops in from the top, and swipes away.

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

  // a finger can push the notification up or off to either side; a tap on it that isn't a button books the call
  const pushed = useRef(false);
  const grab = (e: React.PointerEvent) => {
    const el = box.current?.closest<HTMLElement>(".notice");
    if (!el) return;
    const x0 = e.clientX, y0 = e.clientY;
    let dx = 0, dy = 0;
    pushed.current = false;
    const move = (m: PointerEvent) => {
      dx = m.clientX - x0; dy = Math.min(0, m.clientY - y0);
      if (Math.hypot(dx, dy) > 6) pushed.current = true;
      if (pushed.current) el.style.translate = Math.abs(dx) > -dy ? `${dx}px 0` : `0 ${dy}px`;
    };
    const up = () => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (dy < -28 || Math.abs(dx) > 80) {
        const to = Math.abs(dx) > -dy ? `${Math.sign(dx) * innerWidth}px 0` : "0 -220px";
        el.animate([{ translate: el.style.translate, opacity: 1 }, { translate: to, opacity: 0 }], { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 200, easing: "ease-in", fill: "forwards" }).finished.then(() => close(win.id));
      } else el.style.translate = "";
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };

  if (phone) return (
    <div className="ping" ref={box} onPointerDown={grab} onClickCapture={(e) => { if (pushed.current) { e.preventDefault(); e.stopPropagation(); } }}
      onClick={(e) => { if (!(e.target as HTMLElement).closest("a, button")) book(); }}>
      <span className="who">{lost ? <img className="inked" src="/ink/m-pigeon.webp" alt="" width={44} height={44} /> : <Face s={44} />}</span>
      <p><b>{lost ? "The pigeon" : "Jawad"}</b><span>{lost || !free ? "now" : `free ${free}`}</span></p>
      <h1>{lost ? "This page is gone." : "Would like to access your ambition."}</h1>
      <div className="ways">
        {lost ? <button className="btn" onClick={() => close(win.id)}>Look round</button>
          : <a className="btn" href="/message" onClick={(e) => { e.preventDefault(); write(); }}><span>Send a message</span></a>}
        <a className="btn pri" href="/contact" onClick={(e) => { e.preventDefault(); book(); }}><span>Book a call</span></a>
      </div>
      <button className="x" aria-label="Dismiss" onClick={() => close(win.id)}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.8 9.6 9.4M9.5 2.6 2.4 9.5" /></svg></button>
    </div>
  );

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
