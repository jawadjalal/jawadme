"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { Glyph, Pigeon } from "./art";
import { EMAIL } from "./content";
import { APPS, DOCK, type AppId } from "./registry";
import { close, focus, get, minimise, open, quit, set, useOS, zoom } from "./store";

type Item = { t: string; k?: string; on?: () => void; off?: boolean; tick?: boolean } | "-";
type Menu = { id: string; label: React.ReactNode; name?: string; items: Item[] };

const go = (app: AppId, arg?: string) => () => open(app, arg);

function useMenus(): Menu[] {
  const front = useOS((s) => s.wins.find((w) => w.id === s.front && w.app !== "alert"));
  const wins = useOS((s) => s.wins), dockSize = useOS((s) => s.dock), theme = useOS((s) => s.theme), drift = useOS((s) => s.drift);
  const app: AppId = front?.app ?? "finder", name = APPS[app].name, id = front?.id;
  const shown = wins.filter((w) => w.app !== "alert" && !w.closing);
  return [
    {
      id: "pigeon", label: <Pigeon />, name: "Pigeon menu",
      items: [
        { t: "About This Mac", on: go("about") }, "-", { t: "Settings…", on: go("settings") }, { t: "Book a Call…", on: () => { track("book_open", { src: "menu" }); open("calendar"); } }, "-",
        { t: "Sleep", on: () => set({ asleep: true }) }, { t: "Restart…", on: () => { try { sessionStorage.removeItem("booted"); } catch {} location.href = "/"; } },
      ],
    },
    {
      id: "app", label: <b>{name}</b>, name,
      items: [{ t: `About ${name === "Finder" ? "Jawad" : name}`, on: name === "Finder" ? go("notes", "hello") : go("about", app) }, "-", { t: `Hide ${name}`, off: !id, on: () => id && minimise(id) }, { t: `Quit ${name}`, off: !id, on: () => quit(app) }],
    },
    {
      id: "file", label: "File",
      items: [{ t: "New Finder Window", on: go("finder") }, { t: "New Call…", on: go("calendar") }, "-", { t: "Close Window", off: !id, on: () => id && close(id) }],
    },
    {
      id: "view", label: "View",
      items: [
        { t: "Day", tick: theme === "day", on: () => set({ theme: "day" }) }, { t: "Night", tick: theme === "night", on: () => set({ theme: "night" }) }, { t: "Same as London", tick: theme === "auto", on: () => set({ theme: "auto", hour: null }) }, "-",
        { t: "Bigger Dock", off: dockSize >= 76, on: () => set({ dock: Math.min(76, dockSize + 8) }) }, { t: "Smaller Dock", off: dockSize <= 40, on: () => set({ dock: Math.max(40, dockSize - 8) }) }, "-", { t: "Moving Clouds", tick: drift, on: () => set({ drift: !drift }) },
      ],
    },
    { id: "go", label: "Go", items: DOCK.filter((d): d is AppId => d !== "|").map((d) => ({ t: APPS[d].name, on: go(d) })) },
    {
      id: "window", label: "Window",
      items: [
        { t: "Minimise", off: !id, on: () => id && minimise(id) }, { t: "Zoom", off: !id || APPS[app].fixed, on: () => id && zoom(id) }, { t: "Show All Windows", k: "⌃↑", off: !shown.length, on: () => set({ mission: true }) },
        ...(shown.length ? (["-"] as Item[]) : []), ...shown.map((w): Item => ({ t: w.title ?? APPS[w.app].name, tick: w.id === id, on: () => focus(w.id) })),
      ],
    },
    { id: "help", label: "Help", items: [{ t: "Search", k: "⌘K", on: () => set({ panel: "spotlight" }) }, { t: "Ask Jawad…", on: go("messages") }, { t: "Email Jawad…", on: () => { location.href = `mailto:${EMAIL}`; } }] },
  ];
}

export function MenuBar({ time, date, temp }: { time: string; date: string; temp?: number }) {
  const menus = useMenus(), [up, setUp] = useState<string | null>(null), [blink, setBlink] = useState<string | null>(null);
  const panel = useOS((s) => s.panel), pen = useOS((s) => s.pen);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!up) return;
    const out = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setUp(null);
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [up]);

  // chosen: it blinks twice and goes, as it always has
  const pick = (key: string, it: Exclude<Item, "-">) => {
    if (it.off) return;
    setBlink(key);
    setTimeout(() => { setBlink(null); setUp(null); it.on?.(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150);
  };
  const keys = (e: React.KeyboardEvent) => {
    if (!up) return;
    const i = menus.findIndex((m) => m.id === up), list = [...(bar.current?.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]:not([aria-disabled])') ?? [])], at = list.indexOf(document.activeElement as HTMLElement);
    const to: Record<string, () => void> = {
      Escape: () => { setUp(null); bar.current?.querySelector<HTMLElement>(`[data-m="${up}"]`)?.focus(); },
      ArrowDown: () => list[(at + 1) % list.length]?.focus(),
      ArrowUp: () => list[(at - 1 + list.length) % list.length]?.focus(),
      ArrowRight: () => setUp(menus[(i + 1) % menus.length].id),
      ArrowLeft: () => setUp(menus[(i - 1 + menus.length) % menus.length].id),
    };
    if (to[e.key]) { e.preventDefault(); e.stopPropagation(); to[e.key](); }
  };
  const toggle = (p: "spotlight" | "control") => () => { setUp(null); set({ panel: get().panel === p ? null : p }); };
  return (
    <header className="bar-top" ref={bar} onKeyDown={keys}>
      <div role="menubar" aria-label="Menu bar">
        {menus.map((m) => (
          <div key={m.id} className={`mn mn-${m.id}`} onPointerEnter={() => up && setUp(m.id)}>
            <button role="menuitem" aria-haspopup="menu" aria-expanded={up === m.id} aria-label={m.name} data-m={m.id} onPointerDown={(e) => { if (e.button === 0) setUp(up === m.id ? null : m.id); }} onKeyDown={(e) => { if (["Enter", " ", "ArrowDown"].includes(e.key) && !up) { e.preventDefault(); e.stopPropagation(); setUp(m.id); } }}>
              {m.label}
            </button>
            {up === m.id ? (
              <ul role="menu" className="menu panel">
                {m.items.map((it, i) =>
                  it === "-" ? <li key={i} role="separator" /> : (
                    <li key={i} role="none">
                      <button role="menuitem" tabIndex={-1} aria-disabled={it.off || undefined} data-blink={blink === m.id + i || undefined} onPointerEnter={(e) => !it.off && e.currentTarget.focus({ preventScroll: true })} onClick={() => pick(m.id + i, it)}>
                        <span className="tick">{it.tick ? <Glyph n="tick" s={11} w={2} /> : null}</span>{it.t}{it.k ? <kbd>{it.k}</kbd> : null}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
      <div className="extras">
        <button aria-label="Draw on the desktop" aria-pressed={pen} onClick={() => set({ pen: !pen, panel: null })}><Glyph n="pen" /></button>
        <button aria-label="Search" aria-expanded={panel === "spotlight"} onClick={toggle("spotlight")}><Glyph n="search" /></button>
        <button aria-label="Control centre" aria-expanded={panel === "control"} onClick={toggle("control")}><Glyph n="control" /></button>
        <button className="when" aria-label={`London, ${date}, ${time}`} onClick={() => open("calendar")}>
          {temp !== undefined ? <span className="temp">{temp}°</span> : null}<span className="d">{date}</span><span>{time}</span>
        </button>
      </div>
    </header>
  );
}
