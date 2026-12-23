"use client";

import { set, useOS, type Theme } from "../store";
import { clock, edges, london } from "../sun";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const LIGHT: { id: Theme; t: string }[] = [{ id: "day", t: "Day" }, { id: "night", t: "Night" }, { id: "auto", t: "London’s" }];
const Switch = ({ on, go, label }: { on: boolean; go: () => void; label: string }) => <button role="switch" aria-checked={on} aria-label={label} className="onoff" onClick={go}><i /></button>;

export function Settings({ phone }: AppProps) {
  const s = useOS((x) => x), { ahead } = london(), { up, down } = edges(ahead);
  return (
    <div className="col settings">
      <Bar title="Settings" />
      <div className="scroll">
        <div className="lights-pick" role="radiogroup" aria-label="Light">
          {LIGHT.map((l) => (
            <button key={l.id} role="radio" aria-checked={s.theme === l.id} onClick={() => set({ theme: l.id, hour: l.id === "auto" ? null : s.hour })}>
              <span className={`mini ${l.id}`} />{l.t}
            </button>
          ))}
        </div>
        <p className="dim hint">In London the sun is up from {clock(up)} to {clock(down)} today.<br />Weather data by <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a>.</p>
        <ul>
          <li><span>Moving clouds</span><Switch label="Moving clouds" on={s.drift} go={() => set({ drift: !s.drift })} /></li>
          <li><span>Rain</span><Switch label="Rain" on={!!s.rain} go={() => set({ rain: !s.rain })} /></li>
          {phone ? null : <>
            <li><span>Dock size</span><input type="range" className="range small" min={40} max={76} value={s.dock} style={{ "--v": `${((s.dock - 40) / 36) * 100}%` } as React.CSSProperties} aria-label="Dock size" onChange={(e) => set({ dock: +e.target.value })} /></li>
            <li><span>Dock swells under the pointer</span><Switch label="Dock swells under the pointer" on={s.magnify} go={() => set({ magnify: !s.magnify })} /></li>
          </>}
        </ul>
      </div>
    </div>
  );
}
