"use client";

// On a phone the machine is a phone. The same programs, one at a time, and the same London behind them.

import { useState } from "react";
import type { Booking } from "@/components/felt/booking";
import { Alert } from "./apps/Alert";
import { Glyph } from "./art";
import { appView, type Sky } from "./Desktop";
import { APPS, icon, type AppId } from "./registry";
import { close, get, open, set, useOS, type Win } from "./store";
import { Control } from "./Panels";
import { Wallpaper } from "./Wallpaper";

const HOME: AppId[] = ["finder", "compass", "figma", "blender", "claude", "tools", "booth", "settings"];
const FOOT: AppId[] = ["calendar", "messages", "photos", "notes"];
type S = { hour: number; ahead: number; day: number; rain: boolean; time: string; date: string };

function App({ a, day }: { a: AppId; day: number }) {
  return (
    <button className="pa" onClick={() => open(a)}>
      <span className="ic"><img src={icon(a)} alt="" width={128} height={128} fetchPriority="low" />{a === "calendar" ? <b className="date">{day}</b> : null}</span>
      <span>{APPS[a].name}</span>
    </button>
  );
}

export function Phone({ booking, sky, s, night, wins }: { booking: Booking; sky: Sky; s: S; night: boolean; wins: Win[] }) {
  const panel = useOS((x) => x.panel), [off, setOff] = useState(false);
  const alert = wins.find((w) => w.app === "alert" && !w.closing), stack = wins.filter((w) => w.app !== "alert"), top = [...stack].sort((a, b) => b.z - a.z).find((w) => !w.closing);
  const home = () => { setOff(true); setTimeout(() => { set({ wins: get().wins.filter((w) => w.app === "alert"), front: null }); setOff(false); }, 170); };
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
        const View = appView(w.app);
        return (
          <section key={w.id} className="sheet" role="dialog" aria-label={w.title ?? APPS[w.app].name} data-closing={w.closing || (off && w === top) || undefined} hidden={w !== top && !w.closing} style={{ zIndex: w.z }}>
            <div className="status"><button onClick={() => (stack.length > 1 ? close(w.id) : home())}><Glyph n="back" s={15} w={1.8} />{stack.length > 1 ? "Back" : "Home"}</button><span>{s.time}</span></div>
            <div className="body"><View win={w} booking={booking} phone /></div>
            <button className="bar-home" aria-label="Home" onClick={home}><i /></button>
          </section>
        );
      })}
      {alert && !top ? <div className="over"><div className="popup"><Alert win={alert} booking={booking} phone /></div></div> : null}
      {panel === "control" ? <><div className="catch" onPointerDown={() => set({ panel: null })} /><Control hour={s.hour} ahead={s.ahead} raining={s.rain} /></> : null}
    </>
  );
}
