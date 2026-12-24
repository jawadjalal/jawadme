"use client";

import dynamic from "next/dynamic";
import { Component, memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Booking } from "@/components/felt/booking";
import { track } from "@/lib/track";
import { Face, Pigeon } from "./art";
import { fileById } from "./content";
import { Dock } from "./Dock";
import { hand, ui } from "./fonts";
import { Bird } from "./Bird";
import { SunGrip } from "./Grip";
import { Ground } from "./Ground";
import { Icons, Pen, Sticky } from "./Icons";
import { MenuBar } from "./MenuBar";
import { Control, Spotlight } from "./Panels";
import { pathFor, titleFor } from "./pages";
import { Phone } from "./Phone";
import { APPS, type AppId } from "./registry";
import { BAR, focus, get, open, place, refit, restore, scale, set, useOS, view, type Pic, type Win } from "./store";
import { clock, isNight, london } from "./sun";
import { Wallpaper } from "./Wallpaper";
import { Window } from "./Window";
import { usePhone } from "./useMedia";
import "./os.css";
import "./apps.css";

/** One dropped file on bad wifi is asked for again, twice, before anyone hears about it. */
const again = <T,>(f: () => Promise<T>) => () => f().catch(() => pause(500).then(f)).catch(() => pause(2000).then(f));
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Every program is its own file, fetched when it is opened, or a moment after the page has settled.
const LOAD = {
  alert: again(() => import("./apps/Alert").then((m) => m.Alert)), about: again(() => import("./apps/About").then((m) => m.About)), finder: again(() => import("./apps/Finder").then((m) => m.Finder)), notes: again(() => import("./apps/Notes").then((m) => m.Notes)),
  photos: again(() => import("./apps/Photos").then((m) => m.Photos)), compass: again(() => import("./apps/Compass").then((m) => m.Compass)), messages: again(() => import("./apps/Messages").then((m) => m.Messages)), calendar: again(() => import("./apps/Calendar").then((m) => m.Calendar)),
  claude: again(() => import("./apps/Terminal").then((m) => m.Terminal)), tools: again(() => import("./apps/Tools").then((m) => m.Tools)), settings: again(() => import("./apps/Settings").then((m) => m.Settings)), trash: again(() => import("./apps/Trash").then((m) => m.Trash)), preview: again(() => import("./apps/Preview").then((m) => m.Preview)),
  blog: again(() => import("./apps/Blog").then((m) => m.Blog)), film: again(() => import("./apps/Film").then((m) => m.Film)),
  inkshade: again(() => import("./apps/Inkshade").then((m) => m.Inkshade)), mail: again(() => import("./apps/Mail").then((m) => m.Mail)),
};
const wait = () => <div className="wait">Sharpening a pencil…</div>;
const Alert = dynamic(LOAD.alert), About = dynamic(LOAD.about), Finder = dynamic(LOAD.finder, { loading: wait }), Notes = dynamic(LOAD.notes, { loading: wait }), Photos = dynamic(LOAD.photos, { loading: wait }), Compass = dynamic(LOAD.compass, { loading: wait }), Messages = dynamic(LOAD.messages, { loading: wait });
const Calendar = dynamic(LOAD.calendar), Terminal = dynamic(LOAD.claude, { loading: wait }), Tools = dynamic(LOAD.tools, { loading: wait }), Settings = dynamic(LOAD.settings, { loading: wait }), Trash = dynamic(LOAD.trash, { loading: wait }), Preview = dynamic(LOAD.preview, { loading: wait }), Blog = dynamic(LOAD.blog, { loading: wait }), Film = dynamic(LOAD.film, { loading: wait }), Inkshade = dynamic(LOAD.inkshade, { loading: wait }), Mail = dynamic(LOAD.mail, { loading: wait });
// the three heavy ones are only fetched when somebody looks like opening them
const BIG = { figma: again(() => import("./apps/Figma")), blender: again(() => import("./apps/Blender")), booth: again(() => import("./apps/Booth")) };
const Figma = dynamic(BIG.figma, { ssr: false, loading: wait });
const Blender = dynamic(BIG.blender, { ssr: false, loading: wait });
const Booth = dynamic(BIG.booth, { ssr: false, loading: wait });

export type Sky = { temp?: number; rain: boolean };
export type Boot = { app: AppId; arg?: string; pic?: Pic };
export type AppProps = { win: Win; booking: Booking; phone?: boolean };

const VIEWS: Record<AppId, React.ComponentType<AppProps>> = {
  alert: Alert, about: About, finder: Finder, notes: Notes, photos: Photos, compass: Compass, messages: Messages, calendar: Calendar, claude: Terminal, figma: Figma, blender: Blender, tools: Tools, booth: Booth, settings: Settings, trash: Trash, preview: Preview, reader: Notes, blog: Blog, film: Film, inkshade: Inkshade, mail: Mail,
};
/** A program that breaks, or never arrives, takes down its own window and nothing else. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError = () => ({ bad: true });
  render() {
    return this.state.bad ? <div className="wait"><span>This one didn’t load.</span><button className="btn" onClick={() => location.reload()}>Try again</button></div> : this.props.children;
  }
}
/** What is inside a window. It is only drawn again when its own window changes, so ten open ones are as quick as one. */
export const Inside = memo(function Inside({ win, booking, phone }: AppProps) {
  const View = VIEWS[win.app];
  return <Safe><View win={win} booking={booking} phone={phone} /></Safe>;
}, (a, b) => a.win.app === b.win.app && a.win.arg === b.win.arg && a.win.ask === b.win.ask && a.win.pic === b.win.pic && a.win.id === b.win.id && a.booking === b.booking && a.phone === b.phone);
/** A finger or a pointer on an icon is already asking for the program behind it. */
const warm = (e: React.PointerEvent) => {
  const a = (e.target as HTMLElement).closest?.<HTMLElement>("[data-app]")?.dataset.app as AppId | undefined, f = a && { ...LOAD, ...BIG, reader: LOAD.notes }[a];
  void f?.().catch(() => {});
};

/** The window an address opens on. The server draws it for a 1440 by 900 screen, and the browser puts it right. */
const first = (b: Boot, v?: { w: number; h: number }): Win[] => [{ id: "boot", app: b.app, arg: b.arg, pic: b.pic, title: b.app === "preview" ? fileById(b.arg)?.name ?? b.pic?.name : undefined, ...place(b.app, 0, v, b.arg, b.pic), z: 5 }];
const pathOf = (w?: Win) => (w && pathFor(w.app, w.arg)) || "/";

/** Everything that depends on the time over London. */
function useSky(sky: Sky) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(t);
  }, []);
  const theme = useOS((s) => s.theme), own = useOS((s) => s.hour), wet = useOS((s) => s.rain);
  const real = useMemo(() => (now ? london(now) : { hour: 11, ahead: 0, day: 23 }), [now]);
  const hour = own ?? real.hour;
  const dark = theme === "auto" ? isNight(hour, real.ahead) : theme === "night";
  // a day picked at midnight still wants a sun in it
  const shown = theme === "auto" || isNight(hour, real.ahead) === dark ? hour : dark ? 23 : 12 + real.ahead;
  return { ready: !!now, hour: shown, ahead: real.ahead, day: real.day, dark, rain: wet ?? sky.rain, time: now ? clock(real.hour) : "", date: now ? new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" }).format(now).replace(",", "") : "" };
}

/** Day to night and back: the new light is hatched in over the old one, line by line. */
function useNight(dark: boolean, ready: boolean) {
  const [night, setNight] = useState(false), seen = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const put = () => { document.documentElement.dataset.light = dark ? "night" : "day"; setNight(dark); };
    const doc = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } };
    if (!seen.current || !doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) { seen.current = true; return put(); }
    document.documentElement.dataset.turning = "1";
    doc.startViewTransition(put).finished.finally(() => delete document.documentElement.dataset.turning);
  }, [dark, ready]);
  return night;
}

/** All the windows at once, shrunk to fit side by side. */
function spread(wins: Win[]) {
  const v = view(), n = wins.length, cols = Math.ceil(Math.sqrt((n * (v.w / v.h)) / 1.3)), rows = Math.ceil(n / cols), top = BAR + 34, W = (v.w - 80) / cols, H = (v.h - top - 120) / rows;
  return Object.fromEntries(wins.map((w, i) => {
    const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, k = Math.min((W - 44) / w.w, (H - 44) / w.h, 0.9);
    const cx = v.w / 2 + ((i % cols) - (inRow - 1) / 2) * W, cy = top + (r + 0.5) * H;
    return [w.id, `translate3d(${cx - (w.w * k) / 2}px,${cy - (w.h * k) / 2}px,0) scale(${k})`];
  }));
}

export function Desktop({ boot, booking, sky }: { boot: Boot; booking: Booking; sky: Sky }) {
  const phone = usePhone();
  const [tidy, setTidy] = useState(0), [ready, setReady] = useState(false), [start] = useState(() => first(boot, { w: 1440, h: 900 }));
  const live = useOS((s) => s.wins), front = useOS((s) => s.front), panel = useOS((s) => s.panel), mission = useOS((s) => s.mission), asleep = useOS((s) => s.asleep), pen = useOS((s) => s.pen);
  const s = useSky(sky), night = useNight(s.dark, s.ready), wins = ready ? live : start;

  useEffect(() => {
    restore();
    const wins = first(boot);
    set({ wins, front: wins[0].id });
    setReady(true);
    // early.ts is waiting for this, with anything that was pressed before now
    document.documentElement.dataset.live = "1";
    requestAnimationFrame(() => dispatchEvent(new Event("live")));
    // the calendar first: it is one click away. The rest once nothing else is going on.
    void LOAD.calendar();
    // Only when they are all here is it anyone else's turn on the wire (PostHog.tsx waits for this).
    const t = setTimeout(() => void Promise.allSettled(Object.values(LOAD).map((f) => f())).then(() => { document.documentElement.dataset.settled = "1"; dispatchEvent(new Event("settled")); }), 2600);
    // the screen changes size under it, or is turned on its side: once a frame, however fast it goes
    let raf = 0;
    const fit = () => { raf = raf || requestAnimationFrame(() => { raf = 0; document.documentElement.style.setProperty("--k", `${scale()}`); refit(); }); };
    addEventListener("resize", fit);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); removeEventListener("resize", fit); };
  }, [boot]);

  // the address bar follows the window in front
  useEffect(() => {
    if (!ready) return;
    const w = live.find((q) => q.id === front), path = pathOf(w);
    if (location.pathname !== path) history.replaceState(history.state, "", path);
    document.title = !w || w.app === "alert" ? "Jawad Jalal" : (titleFor(w.app, w.arg) ?? `${w.title ?? APPS[w.app].name}, by Jawad Jalal`);
  }, [front, live, ready]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input,textarea,[contenteditable]"), st = get();
      if (st.asleep) return set({ asleep: false });
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); set({ panel: st.panel === "spotlight" ? null : "spotlight" }); }
      else if (e.key === "/" && !typing) { e.preventDefault(); set({ panel: "spotlight" }); }
      else if (e.ctrlKey && e.key === "ArrowUp") { e.preventDefault(); set({ mission: !st.mission && st.wins.some((w) => !w.min) }); }
      else if (e.key === "Escape") { if (st.panel) set({ panel: null }); else if (st.mission) set({ mission: false }); else if (st.pen) set({ pen: false }); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const wake = useCallback(() => set({ asleep: false }), []);
  const cls = `os ${ui.variable} ${hand.variable}`;
  // the server sends both, and the stylesheet shows the one that fits until the page knows
  const hand_ = phone === false ? null : <div key="phone" className={`${cls} is-phone`} data-only={phone === null ? "phone" : undefined} data-ready={ready || undefined} onPointerDownCapture={warm}><Phone booking={booking} sky={sky} s={s} night={night} wins={wins} /></div>;
  if (phone) return <>{hand_}</>;

  const open_ = wins.filter((w) => w.app !== "alert" && !w.min && !w.closing), where = mission ? spread(open_) : {};
  return (
    <>
    {hand_}
    <div key="desk" className={cls} data-only={phone === null ? "desk" : undefined} data-ready={ready || undefined} data-mission={mission || undefined} data-pen={pen || undefined} onPointerOver={warm} onPointerDownCapture={warm}>
      <Wallpaper hour={s.hour} ahead={s.ahead} night={night} rain={s.rain} />
      <div className="lens">
      <Pen />
      <main className="desk">
        <Ground night={night} tidy={() => setTidy((n) => n + 1)} />
        <SunGrip hour={s.hour} ahead={s.ahead} night={night} />
        <Icons key={tidy} />
        <Sticky />
        {ready ? <Bird /> : null}
        <div id="ghost" aria-hidden="true" />
        {mission ? <button className="veil" aria-label="Put the windows back" onClick={() => set({ mission: false })} /> : null}
        {wins.filter((w) => !mission || w.app !== "alert").map((w) => {
          return (
            <Window key={w.id} win={w} mission={where[w.id]}>
              <Inside win={w} booking={booking} />
              {mission ? <button className="pick" aria-label={`Bring ${w.title ?? APPS[w.app].name} to the front`} onClick={() => { set({ mission: false }); focus(w.id); }}><span>{w.title ?? APPS[w.app].name}</span></button> : null}
            </Window>
          );
        })}
      </main>
      <MenuBar time={s.time} date={s.date} temp={sky.temp} />
      <Dock day={s.day} />
      {panel ? <div className="catch" onPointerDown={() => set({ panel: null })} /> : null}
      {panel === "spotlight" ? <Spotlight /> : null}
      {panel === "control" ? <Control hour={s.hour} ahead={s.ahead} raining={s.rain} /> : null}
      <Nudge />
      {asleep ? <button className="sleep" aria-label="Wake up" onClick={wake}><Pigeon s={44} /></button> : null}
      </div>
    </div>
    </>
  );
}

/** One notification, once, and only if the calendar has not been opened by then. */
function Nudge() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let t = 0;
    try { if (sessionStorage.getItem("nudged")) return; } catch {}
    t = window.setTimeout(() => {
      if (get().wins.some((w) => w.app === "calendar" || w.app === "messages" || w.app === "alert") || document.hidden) return;
      setOn(true);
      try { sessionStorage.setItem("nudged", "1"); } catch {}
    }, 60_000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { if (on) { const t = setTimeout(() => setOn(false), 12_000); return () => clearTimeout(t); } }, [on]);
  if (!on) return null;
  return (
    <div className="note-in panel" role="status">
      <button onClick={() => { setOn(false); track("book_open", { src: "nudge" }); open("calendar"); }}>
        <Face s={42} small />
        <span><b>Jawad</b>You’ve been here a minute. What are you building?</span>
      </button>
    </div>
  );
}
