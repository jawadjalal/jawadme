"use client";

// On a phone the machine is a phone. The same programs, one at a time, and the same London behind them.

import { useRef, useState } from "react";
import type { Booking } from "@/components/felt/booking";
import { Alert } from "./apps/Alert";
import { Glyph } from "./art";
import { Inside, type Sky } from "./Desktop";
import { Go } from "./Go";
import { pathFor } from "./pages";
import { APPS, icon, type AppId } from "./registry";
import { close, get, open, set, useOS, type Win } from "./store";
import { Control } from "./Panels";
import { Wallpaper } from "./Wallpaper";

const HOME: AppId[] = ["mail", "blog", "inkshade", "film", "finder", "compass", "tools", "figma", "blender", "claude", "booth", "settings"];
const FOOT: AppId[] = ["calendar", "messages", "photos", "notes"];
type S = { hour: number; ahead: number; day: number; rain: boolean; time: string; date: string };

function App({ a, day }: { a: AppId; day: number }) {
  return (
    <Go className="pa" data-app={a} to={pathFor(a)} go={() => open(a)}>
      <span className="ic"><img src={icon(a)} alt="" width={128} height={128} fetchPriority="low" />{a === "calendar" ? <b className="date">{day}</b> : null}</span>
      <span>{APPS[a].name}</span>
    </Go>
  );
}

export function Phone({ booking, sky, s, night, wins }: { booking: Booking; sky: Sky; s: S; night: boolean; wins: Win[] }) {
  const panel = useOS((x) => x.panel), [off, setOff] = useState(false);
  const alert = wins.find((w) => w.app === "alert" && !w.closing), stack = wins.filter((w) => w.app !== "alert"), top = [...stack].sort((a, b) => b.z - a.z).find((w) => !w.closing);
  const home = () => { setOff(true); setTimeout(() => { set({ wins: get().wins.filter((w) => w.app === "alert"), front: null }); setOff(false); }, 170); };
  // the bar at the bottom is something you can hold: the page comes with your finger, and lets go home or settles back
  const pulled = useRef(false);
  const pull = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget.closest<HTMLElement>(".sheet")!, y0 = e.clientY, h = innerHeight;
    let y = y0, v = 0, last = e.timeStamp;
    pulled.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    const at = (d: number) => `translateY(${(-d * 0.62).toFixed(1)}px) scale(${(1 - Math.min(0.5, (d / h) * 0.7)).toFixed(4)})`;
    const go = (m: PointerEvent) => {
      const d = Math.max(0, y0 - m.clientY);
      v = (y - m.clientY) / Math.max(1, m.timeStamp - last); y = m.clientY; last = m.timeStamp;
      if (d > 6) pulled.current = true;
      if (pulled.current) { el.dataset.held = ""; el.style.transform = at(d); }
    };
    const up = () => {
      removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (!pulled.current) return;
      const d = Math.max(0, y0 - y), still = matchMedia("(prefers-reduced-motion: reduce)").matches, away = d > 90 || v > 0.45;
      const end = () => { el.style.transform = ""; delete el.dataset.held; };
      if (away) el.animate([{ transform: at(d), opacity: 1 }, { transform: `translateY(${-h * 0.2}px) scale(.3)`, opacity: 0 }], { duration: still ? 1 : 220, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished.then(() => set({ wins: get().wins.filter((w) => w.app === "alert"), front: null }), end);
      else el.animate([{ transform: at(d) }, { transform: "none" }], { duration: still ? 1 : 320, easing: "cubic-bezier(.3,1.35,.5,1)" }).finished.then(end, end);
    };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  return (
    <>
      <Wallpaper hour={s.hour} ahead={s.ahead} night={night} rain={s.rain} />
      <div className="status" hidden={!!top}>
        <span>{s.time}</span>
        <button aria-label="Control centre" onClick={() => set({ panel: panel === "control" ? null : "control" })}>{sky.temp !== undefined ? `${sky.temp}° ` : ""}London<Glyph n="control" s={17} /></button>
      </div>
      <main className="home" aria-hidden={!!top || undefined} inert={!!top || undefined}>
        <ul className="pgrid">{HOME.map((a) => <li key={a}><App a={a} day={s.day} /></li>)}</ul>
        <nav className="pdock" aria-label="Dock">{FOOT.map((a) => <App key={a} a={a} day={s.day} />)}</nav>
      </main>
      {stack.map((w) => {
        return (
          <section key={w.id} className="sheet" role="dialog" aria-label={w.title ?? APPS[w.app].name} data-closing={w.closing || (off && w === top) || undefined} hidden={w !== top && !w.closing} style={{ zIndex: w.z }}>
            <div className="status"><button onClick={() => (stack.length > 1 ? close(w.id) : home())}><Glyph n="back" s={15} w={1.8} />{stack.length > 1 ? "Back" : "Home"}</button><span>{s.time}</span></div>
            <div className="body"><Inside win={w} booking={booking} phone /></div>
            <button className="bar-home" aria-label="Home" onClick={() => { if (!pulled.current) home(); }} onPointerDown={pull}><i /></button>
          </section>
        );
      })}
      {alert && !top ? <div className="over"><div className="popup"><Alert win={alert} booking={booking} phone /></div></div> : null}
      {panel === "control" ? <><div className="catch" onPointerDown={() => set({ panel: null })} /><Control hour={s.hour} ahead={s.ahead} raining={s.rain} /></> : null}
    </>
  );
}
