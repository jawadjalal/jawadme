"use client";

// The one ask on the site, as a sentence you finish. What you type goes to his cal.com page as the note on the booking.
// Send it and the paper plane leaves first. Without scripts it is a plain form that opens the same page.

import { useEffect, useRef, useState } from "react";
import { trackBooking } from "@/components/cal";
import { BOOK } from "@/components/felt/copy";
import { EXAMPLES } from "@/content/jj";
import { Plane } from "./Plane";

const FLIGHT = 700;

export function note(building: string, stuck: string) {
  const b = building.trim(), s = stuck.trim();
  const words = [b && `I'm building ${b}`, s && `I'm stuck on ${s}`].filter(Boolean).join(" and ");
  return words ? `${BOOK}?notes=${encodeURIComponent(words + ".")}` : BOOK;
}

function Blank({ name, label, hint, value, set }: { name: string; label: string; hint: string; value: string; set: (v: string) => void }) {
  return (
    <span className="blank hand">
      <span aria-hidden="true">{value || hint}</span>
      <input size={1} name={name} aria-label={label} placeholder={hint} value={value} onChange={(e) => set(e.target.value)} maxLength={120} autoComplete="off" enterKeyHint="go" />
    </span>
  );
}

export function Ask({ src, free }: { src: string; free?: string }) {
  const [b, setB] = useState(""), [s, setS] = useState(""), [n, setN] = useState(0);
  const plane = useRef<HTMLSpanElement>(null), form = useRef<HTMLFormElement>(null), away = useRef(false);

  // the example changes until you start writing
  useEffect(() => {
    if (b || s || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!form.current?.contains(document.activeElement)) setN((x) => (x + 1) % EXAMPLES.length);
    }, 3200);
    return () => clearInterval(id);
  }, [b, s]);

  // coming back with the back button finds the plane on the desk again
  useEffect(() => {
    const back = () => {
      away.current = false;
      plane.current?.getAnimations().forEach((a) => a.id === "fly" && a.cancel());
    };
    addEventListener("pageshow", back);
    return () => removeEventListener("pageshow", back);
  }, []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (away.current) return;
    away.current = true;
    trackBooking("book_open", src);
    const to = note(b, s), el = plane.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return location.assign(to);
    const at = el.getBoundingClientRect(), x = innerWidth - at.left + 80, y = at.top + 160;
    el.animate(
      [
        { transform: "none", easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
        { transform: "translate(-26px, 12px) rotate(-10deg)", offset: 0.24, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
        { transform: `translate(${x}px, ${-y}px) rotate(-6deg) scale(1.5)` },
      ],
      { duration: FLIGHT, fill: "forwards", id: "fly" },
    );
    setTimeout(() => location.assign(to), FLIGHT - 60);
  };

  return (
    <form className="ask" ref={form} action={BOOK} onSubmit={send}>
      <p>
        I&apos;m building <Blank name="building" label="What you're building" hint={EXAMPLES[n][0]} value={b} set={setB} />{" "}
        <span className="nb">and I&apos;m stuck on</span> <Blank name="stuck" label="Where it's stuck" hint={EXAMPLES[n][1]} value={s} set={setS} />
      </p>
      <div className="go">
        <button type="submit" className="btn pri big">Book 15 minutes with me</button>
        <span className="plane" ref={plane}><span><Plane /></span></span>
      </div>
      <p className="free">{free ? `Next free: ${free}, London time` : "Free, and on video."}</p>
    </form>
  );
}
