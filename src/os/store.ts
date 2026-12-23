"use client";

// The window manager. One small store, no library: windows are plain records, and moving one never re-renders React
// (Window.tsx writes the transform itself and commits here when the drag ends).

import { useSyncExternalStore } from "react";
import { fitDock, fitWindow } from "./fit";
import { APPS, type AppId } from "./registry";

export type Win = { id: string; app: AppId; arg?: string; title?: string; x: number; y: number; w: number; h: number; z: number; min?: boolean; full?: Box; closing?: boolean; from?: Box; face?: Box; pic?: Pic };
/** A picture that only has an address: older work, sent down by the server with the page. */
export type Pic = { name: string; line: string; alt: string; src: string; w: number; h: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Theme = "auto" | "day" | "night";
export type Panel = "spotlight" | "control" | "weather" | null;

type State = {
  wins: Win[];
  front: string | null;
  panel: Panel;
  theme: Theme;
  /** the hour over London, or null for the real one */
  hour: number | null;
  rain: boolean | null;
  /** the sun or the moon, while it is off its road: parts of the screen */
  held: { x: number; y: number } | null;
  pen: boolean;
  mission: boolean;
  dock: number;
  magnify: boolean;
  drift: boolean;
  asleep: boolean;
  emptied: boolean;
  /** apps on their way up, for the dock's bounce */
  launching: AppId | null;
};

let state: State = {
  wins: [], front: null, panel: null, theme: "auto", hour: null, rain: null, held: null, pen: false, mission: false, dock: 58, magnify: true, drift: true, asleep: false, emptied: false, launching: null,
};
const subs = new Set<() => void>();
const first = state;
export const get = () => state;
export function set(p: Partial<State>) {
  state = { ...state, ...p };
  subs.forEach((f) => f());
  if ("theme" in p || "dock" in p || "magnify" in p || "drift" in p) save();
}
const sub = (f: () => void) => (subs.add(f), () => void subs.delete(f));
export function useOS<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(sub, () => pick(state), () => pick(first));
}

const KEY = "jawados";
function save() {
  try {
    const { theme, dock, magnify, drift } = state;
    localStorage.setItem(KEY, JSON.stringify({ theme, dock, magnify, drift }));
  } catch {}
}
export function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    set({ theme: s.theme ?? "auto", dock: s.dock ?? 58, magnify: s.magnify ?? true, drift: s.drift ?? true });
  } catch {}
}

export const BAR = 28;
let z = 10, n = 0;
export const view = () => (typeof window === "undefined" ? { w: 1440, h: 900 } : { w: innerWidth, h: innerHeight });

/** The dock's icon size on this screen. */
export const dockSize = (want = state.dock, v = view()) => fitDock(want, v);
export const place = (app: AppId, count: number, v = view()): Box => fitWindow(APPS[app], count, v, dockSize(state.dock, v));

const same = (w: Win, app: AppId, arg?: string) => w.app === app && !w.closing && (!APPS[app].many || w.arg === arg);

export function open(app: AppId, arg?: string, title?: string) {
  const had = state.wins.find((w) => same(w, app, arg));
  if (had) {
    if (arg !== undefined && had.arg !== arg) state = { ...state, wins: state.wins.map((w) => (w === had ? { ...w, arg } : w)) };
    return focus(had.id);
  }
  const win: Win = { id: `${app}-${++n}`, app, arg, title, ...place(app, state.wins.filter((w) => w.app !== "alert").length), z: ++z };
  // the question on the way in goes away once something else is wanted
  set({ wins: [...state.wins.filter((w) => w.app !== "alert"), win], front: win.id, panel: null, launching: app });
  setTimeout(() => state.launching === app && set({ launching: null }), 700);
}
/** The question on the way in becomes the calendar: the same window, growing. */
export function morph(id: string, app: AppId, face?: Box) {
  const w = state.wins.find((q) => q.id === id);
  if (!w || state.wins.some((q) => q.app === app && !q.closing)) { if (w) close(id); return open(app); }
  set({ wins: state.wins.map((q) => (q === w ? { ...q, app, arg: undefined, face, from: { x: w.x, y: w.y, w: w.w, h: w.h }, ...place(app, 0) } : q)), front: id });
}
export function focus(id: string) {
  const w = state.wins.find((q) => q.id === id);
  if (!w || (state.front === id && !w.min && !state.panel)) return;
  set({ wins: state.wins.map((q) => (q.id === id ? { ...q, z: ++z, min: false } : q)), front: id, panel: null });
}
const next = (wins: Win[]) => wins.filter((w) => !w.min && !w.closing).sort((a, b) => b.z - a.z)[0]?.id ?? null;
export function close(id: string) {
  const wins = state.wins.map((w) => (w.id === id ? { ...w, closing: true } : w));
  set({ wins, front: state.front === id ? next(wins) : state.front });
  setTimeout(() => set({ wins: state.wins.filter((w) => w.id !== id) }), 140);
}
export function minimise(id: string) {
  const wins = state.wins.map((w) => (w.id === id ? { ...w, min: true } : w));
  set({ wins, front: next(wins) });
}
export function move(id: string, b: Partial<Pick<Win, "x" | "y" | "w" | "h" | "full" | "from">>) {
  set({ wins: state.wins.map((w) => (w.id === id ? { ...w, ...b } : w)) });
}
/** The green button: fill the space between the menu bar and the dock, or go back. */
export function zoom(id: string) {
  const w = state.wins.find((q) => q.id === id), v = view();
  if (!w || APPS[w.app].fixed) return;
  if (w.full) move(id, { ...w.full, full: undefined });
  else move(id, { full: { x: w.x, y: w.y, w: w.w, h: w.h }, x: 8, y: BAR + 8, w: v.w - 16, h: v.h - BAR - dockSize() - 38 });
}
export const quit = (app: AppId) => state.wins.filter((w) => w.app === app).forEach((w) => close(w.id));
