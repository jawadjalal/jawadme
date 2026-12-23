"use client";

// The point of the whole machine: Cal.com's own booking page, live, with the sentence on the left already in its notes.
// Until it arrives a drawn month stands in its place, and a day picked there is opened when it does.

import { useEffect, useMemo, useRef, useState } from "react";
import { loadCal, trackBooking } from "@/components/cal";
import { Face } from "../art";
import { BOOK, EXAMPLES } from "../content";
import { nextFree } from "../free";
import { useOS } from "../store";
import { london } from "../sun";
import type { AppProps } from "../Desktop";
import { Bar, Tool } from "./ui";

const LINK = new URL(BOOK).pathname.slice(1);
/** The narrowest Cal.com can be and still show the month and the times side by side. */
const WIDE = 770;
const pad = (n: number) => String(n).padStart(2, "0");
const VARS = (ink: string, paper: string, wash: string, hair: string, dim: string) => ({
  "cal-brand": ink, "cal-brand-emphasis": ink, "cal-brand-text": paper, "cal-bg": paper, "cal-bg-muted": wash, "cal-bg-emphasis": hair, "cal-bg-subtle": wash, "cal-border": hair, "cal-border-emphasis": ink, "cal-border-subtle": hair, "cal-border-booker": paper, "cal-text": ink, "cal-text-emphasis": ink, "cal-text-subtle": dim, "cal-text-muted": dim,
});

function Embed({ notes, date, onReady }: { notes: string; date?: string; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), [k, setK] = useState(1), night = typeof document !== "undefined" && document.documentElement.dataset.light === "night";
  useEffect(() => {
    const el = box.current!.parentElement!, fit = () => { const w = el.clientWidth; setK(w < WIDE && w > 520 ? Math.max(0.74, w / WIDE) : 1); };
    fit();
    const o = new ResizeObserver(fit);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    const el = box.current!, Cal = loadCal(), ns = `os${Date.now()}`;
    Cal("init", ns, { origin: "https://cal.com" });
    const api = Cal.ns[ns], theme = night ? "dark" : "light";
    api("inline", { elementOrSelector: el, calLink: LINK, config: { layout: "month_view", theme, ...(notes ? { notes } : {}), ...(date ? { date, month: date.slice(0, 7) } : {}), "metadata[src]": "calendar" } });
    api("ui", { theme, hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: VARS("#121212", "#ffffff", "#f3f3f1", "#d9d9d6", "#5d5d5b"), dark: VARS("#fff", "#121212", "#1d1d1c", "#3a3a38", "#a5a5a1") } });
    api("on", { action: "linkReady", callback: onReady });
    api("on", { action: "bookingSuccessfulV2", callback: () => trackBooking("booked", "calendar") });
    return () => el.replaceChildren();
    // opened once for each sentence and day; the page itself is swapped by its key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={box} className="embed" style={k < 1 ? { width: `${100 / k}%`, transform: `scale(${k})` } : undefined} />;
}

function Blank({ value, set, hint, label }: { value: string; set: (v: string) => void; hint: string; label: string }) {
  return <span className="blank"><i aria-hidden="true">{value || hint}</i><input value={value} onChange={(e) => set(e.target.value)} placeholder={hint} aria-label={label} maxLength={110} autoComplete="off" enterKeyHint="next" /></span>;
}

function Month({ booking, pick, on }: { booking: AppProps["booking"]; pick: (iso: string) => void; on?: string }) {
  const [turn, setTurn] = useState(0), now = useMemo(() => new Date(), []), today = london(now).day;
  const y = now.getFullYear(), m = now.getMonth() + turn, head = new Date(Date.UTC(y, m, 1)), lead = (head.getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(head);
  const iso = (d: number) => `${head.getUTCFullYear()}-${pad(head.getUTCMonth() + 1)}-${pad(d)}`;
  const free = new Set(booking.slots.map((x) => x.iso.slice(0, 10)));
  return (
    <div className="month">
      <header><h3>{month}</h3><Tool n="back" label="Month before" off={turn === 0} go={() => setTurn(turn - 1)} /><Tool n="fwd" label="Next month" off={turn === 2} go={() => setTurn(turn + 1)} /></header>
      <div className="grid" role="grid" aria-label={month}>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} className="wd" aria-hidden="true">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1, gone = turn === 0 && d < today;
          return <button type="button" key={d} disabled={gone} data-free={free.has(iso(d)) || undefined} data-on={on === iso(d) || undefined} style={{ "--i": i } as React.CSSProperties} aria-label={`${d} ${month}`} onClick={() => pick(iso(d))}>{d}</button>;
        })}
      </div>
    </div>
  );
}

export function Calendar({ booking, win }: AppProps) {
  const [b, setB] = useState(""), [s, setS] = useState(""), [n, setN] = useState(0), [date, setDate] = useState<string>(), [sent, setSent] = useState(""), [ready, setReady] = useState(false), [slow, setSlow] = useState(false), [live, setLive] = useState(false);
  const front = useOS((x) => x.front === win.id), touched = useRef(false), side = useRef<HTMLDivElement>(null);
  const [free, setFree] = useState<string | null>(null);
  useEffect(() => { setFree(nextFree(booking, new Date())); }, [booking]);

  useEffect(() => {
    if (b || s || !front || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((x) => (x + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, [b, s, front]);

  const words = [b.trim() && `I’m building ${b.trim()}`, s.trim() && `I’m stuck on ${s.trim()}`].filter(Boolean).join(" and ");
  const notes = words ? `${words}.` : "", href = `${BOOK}${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`;

  // the window has finished growing before a whole other website is asked to start inside it
  useEffect(() => { trackBooking("book_open", "calendar"); loadCal(); const t = setTimeout(() => setLive(true), 640); return () => clearTimeout(t); }, []);
  // the sentence goes into the notes once the typing stops, unless a time is already being picked in there
  useEffect(() => {
    if (notes === sent || touched.current) return;
    const t = setTimeout(() => { if (!touched.current) { setReady(false); setSent(notes); } }, 1100);
    return () => clearTimeout(t);
  }, [notes, sent]);
  useEffect(() => {
    const blur = () => { if (side.current?.contains(document.activeElement) && document.activeElement?.tagName === "IFRAME") touched.current = true; };
    addEventListener("blur", blur);
    return () => removeEventListener("blur", blur);
  }, []);
  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => setSlow(true), 9000);
    return () => { clearTimeout(t); setSlow(false); };
  }, [ready, sent, date]);

  return (
    <div className="col cal">
      <Bar />
      <span className="grab" data-drag />
      <div className="scroll split">
        <div className="ask">
          <Face s={76} />
          <h2>15 minutes with Jawad</h2>
          <p className="say-it">I’m building <Blank label="What you’re building" hint={EXAMPLES[n][0]} value={b} set={setB} /> and I’m stuck on <Blank label="Where it’s stuck" hint={EXAMPLES[n][1]} value={s} set={setS} /></p>
          <p className="dim">{free ? `Free, on video. Next one is ${free}.` : "Free, and on video."}</p>
          <a className="fall" href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackBooking("book_open", "calendar-link")}>Open on Cal.com</a>
        </div>
        <div className="times" ref={side} data-ready={ready || undefined}>
          {live ? <Embed key={`${sent}|${date ?? ""}`} notes={sent} date={date} onReady={() => setReady(true)} /> : null}
          <div className="standin" inert={ready || undefined} aria-hidden={ready || undefined}>
            <Month booking={booking} on={date} pick={(d) => { setReady(false); setDate(d); }} />
            {slow ? <a className="btn pri big" href={href} target="_blank" rel="noopener noreferrer"><span>Pick a time on Cal.com</span></a> : <p className="fetching">{date ? "Fetching the times" : "Fetching my calendar"}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
