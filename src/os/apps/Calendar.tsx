"use client";

// The point of the whole machine. Finish the sentence, pick a day, and Cal.com's own booking page opens in this window
// with the sentence already in the notes. If its script can't load, the link under it does the same job.

import { useEffect, useMemo, useRef, useState } from "react";
import { loadCal, trackBooking } from "@/components/cal";
import { Glyph } from "../art";
import { BOOK, EXAMPLES } from "../content";
import { useOS } from "../store";
import { london } from "../sun";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

const LINK = new URL(BOOK).pathname.slice(1);
const pad = (n: number) => String(n).padStart(2, "0");
const VARS = (ink: string, paper: string, wash: string, hair: string, dim: string) => ({
  "cal-brand": ink, "cal-brand-emphasis": ink, "cal-brand-text": paper, "cal-bg": paper, "cal-bg-muted": wash, "cal-bg-emphasis": hair, "cal-bg-subtle": wash, "cal-border": hair, "cal-border-emphasis": ink, "cal-border-subtle": hair, "cal-border-booker": paper, "cal-text": ink, "cal-text-emphasis": ink, "cal-text-subtle": dim, "cal-text-muted": dim,
});

function Booker({ notes, date, onBack, href }: { notes: string; date?: string; onBack: () => void; href: string }) {
  const box = useRef<HTMLDivElement>(null), [slow, setSlow] = useState(false);
  const night = typeof document !== "undefined" && document.documentElement.dataset.light === "night";
  useEffect(() => {
    const el = box.current!, Cal = loadCal(), ns = `os${Date.now()}`;
    Cal("init", ns, { origin: "https://cal.com" });
    const api = Cal.ns[ns], theme = night ? "dark" : "light";
    api("inline", { elementOrSelector: el, calLink: LINK, config: { layout: "month_view", theme, ...(notes ? { notes } : {}), ...(date ? { date, month: date.slice(0, 7) } : {}), "metadata[src]": "calendar" } });
    api("ui", { theme, hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: VARS("#121212", "#ffffff", "#f3f3f1", "#d9d9d6", "#5d5d5b"), dark: VARS("#fff", "#121212", "#1d1d1c", "#3a3a38", "#a5a5a1") } });
    api("on", { action: "bookingSuccessfulV2", callback: () => trackBooking("booked", "calendar") });
    const t = setTimeout(() => setSlow(true), 5000);
    return () => { clearTimeout(t); el.replaceChildren(); };
    // the booking page is opened once, with what was written when it was asked for
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="booker">
      <Bar title="Pick a time" right={<a className="btn" href={href} target="_blank" rel="noopener noreferrer">Open on Cal.com</a>}><Tool n="back" label="Back" go={onBack} /></Bar>
      <div className="scroll">
        <p className="fetching">{slow ? <>Taking its time. <a href={href} target="_blank" rel="noopener noreferrer">Open it on Cal.com</a> instead.</> : "Finding a free afternoon…"}</p>
        <div ref={box} className="embed" />
      </div>
    </div>
  );
}

function Blank({ value, set, hint, label }: { value: string; set: (v: string) => void; hint: string; label: string }) {
  return <span className="blank"><i aria-hidden="true">{value || hint}</i><input value={value} onChange={(e) => set(e.target.value)} placeholder={hint} aria-label={label} maxLength={110} autoComplete="off" enterKeyHint="next" /></span>;
}

export function Calendar({ booking }: AppProps) {
  const [b, setB] = useState(""), [s, setS] = useState(""), [n, setN] = useState(0), [at, setAt] = useState<{ date?: string } | null>(null), [turn, setTurn] = useState(0);
  const front = useOS((x) => x.wins.some((w) => w.id === x.front && w.app === "calendar"));
  const now = useMemo(() => new Date(), []), today = london(now).day;
  useEffect(() => {
    if (b || s || !front || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((x) => (x + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, [b, s, front]);

  const words = [b.trim() && `I'm building ${b.trim()}`, s.trim() && `I'm stuck on ${s.trim()}`].filter(Boolean).join(" and ");
  const notes = words ? `${words}.` : "";
  const href = `${BOOK}${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`;
  const go = (date?: string) => { trackBooking("book_open", "calendar"); setAt({ date }); };

  const y = now.getFullYear(), m = now.getMonth() + turn, head = new Date(Date.UTC(y, m, 1)), lead = (head.getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(head);
  const iso = (d: number) => `${head.getUTCFullYear()}-${pad(head.getUTCMonth() + 1)}-${pad(d)}`;
  const free = new Set(booking.slots.map((x) => x.iso.slice(0, 10)));

  if (at) return <Booker notes={notes} date={at.date} href={href} onBack={() => setAt(null)} />;
  return (
    <form className="col cal" onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Bar />
      <div className="scroll split">
        <div className="ask">
          <h2>Book 15 minutes with me</h2>
          <p className="say-it">I&apos;m building <Blank label="What you're building" hint={EXAMPLES[n][0]} value={b} set={setB} /> and I&apos;m stuck on <Blank label="Where it's stuck" hint={EXAMPLES[n][1]} value={s} set={setS} /></p>
          <button className="btn pri big"><span>Pick a time</span></button>
          <p className="dim">Free, and on video. You&apos;ll know by the end if I&apos;m useful.</p>
          <a className="fall" href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackBooking("book_open", "calendar-link")}>Or open it on Cal.com</a>
        </div>
        <div className="month">
          <header><h3>{month}</h3><Tool n="back" label="Month before" off={turn === 0} go={() => setTurn(turn - 1)} /><Tool n="fwd" label="Next month" off={turn === 2} go={() => setTurn(turn + 1)} /></header>
          <div className="grid" role="grid" aria-label={month}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="wd" aria-hidden="true">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const d = i + 1, gone = turn === 0 && d < today, is = turn === 0 && d === today;
              return <button type="button" key={d} disabled={gone} data-today={is || undefined} data-free={free.has(iso(d)) || undefined} aria-label={`${d} ${month}`} onClick={() => go(iso(d))}>{d}</button>;
            })}
          </div>
          {booking.slots.length ? <ul className="free">{booking.slots.slice(0, 3).map((x) => <li key={x.iso}><button type="button" onClick={() => go(x.iso.slice(0, 10))}><b>{x.day}</b>{x.time}<Glyph n="fwd" s={13} /></button></li>)}</ul> : null}
        </div>
      </div>
    </form>
  );
}
