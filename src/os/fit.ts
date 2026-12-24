// Where things go on this screen. These run twice: inside the program, and as text in the page itself (Os.tsx), so the
// server's window is already in its place at the first paint. That is why neither may use anything from outside itself.

export type Screen = { w: number; h: number };
export type Shape = { w: number; h: number; fixed?: boolean; dx?: number; top?: number; mid?: boolean };

/** How much bigger everything is drawn on a large monitor. A laptop, and anything smaller, is 1. */
export function fitScale(v: Screen) { return Math.max(1, Math.min(1.7, Math.round((0.4 + 0.6 * Math.min(v.w / 1920, v.h / 1080)) * 20) / 20)); }

/** The dock's icon size: what was asked for, or less on a short laptop. */
export function fitDock(want: number, v: Screen) { return Math.min(want, v.h < 700 ? 44 : v.h < 800 ? 50 : 90); }

/** Where a new window goes: in the middle, between the two columns of folders, a little high, stepping down and right from
 *  the one in front. The question on the way in (`mid`) is dead centre. */
export function fitWindow(a: Shape, count: number, v: Screen, dock: number) {
  const bar = 28, foot = dock + 26;
  // a big screen gets bigger windows, up to a point
  const k = a.fixed ? 1 : Math.max(1, Math.min(1.3, v.w / 1500));
  const w = Math.min(Math.round(a.w * k), v.w - 40), h = Math.min(Math.round(a.h * k), v.h - bar - foot - 16);
  const step = a.fixed ? 0 : (count % 6) * 26;
  const mid = (v.w - w) / 2 + (a.dx || 0) * v.w;
  const x = Math.max(12, Math.min(mid + step, v.w - w - 12));
  const y = Math.max(bar + 10, Math.min(a.mid ? (v.h - h) / 2 : bar + (v.h - bar - foot - h) * 0.42 + step, v.h - foot - h));
  return { x: Math.round(x), y: a.top === undefined ? Math.round(y) : Math.round(bar + Math.min(a.top, Math.max(8, (v.h - bar - foot - h) / 2))), w, h };
}
