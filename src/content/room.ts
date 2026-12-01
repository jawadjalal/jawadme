// The rooms you walk through on the home page, built from content/file.ts: the work's order is WORK_ORDER
// there, the ads are his own curation, and every fact lives there once. This file only sizes each frame, hangs
// the ads as one wall and splits the rooms. Never his age.

import { SECTIONS, type Fact, type Frame } from "./file";

export const FRAME_H = 600; // every media frame is this tall in room px; its width follows the work's own aspect

export type Kind = Frame["kind"] | "ad";
export type Piece = {
  id: string;
  name: string;
  kind: Kind;
  w: number;
  h?: number;
  n?: { w?: number; h?: number }; // size on phones
  gap?: number; // space before this frame, added to the room's usual gap
  src?: string;
  poster?: string;
  fit?: "top";
  screens?: string[];
  logo?: string;
  say: string; // the line under the frame in front
  quote?: { text: string; by: string };
  link?: { href: string; label: string };
  facts?: Fact[];
  price?: { name: string; big: string; per: string; inc: string[]; cta: string; plan: string; shot: string };
  x?: number; // a hung wall's frame centre, along the wall from its left end (room px)
  y?: number; // and up or down from the wall's middle
};

export type RoomId = "ads" | "work" | "about" | "pricing" | "contact";
export const ROOM_IDS: RoomId[] = ["ads", "work", "about", "pricing", "contact"];

// each price shows a real thing of that kind he made
const SHOT: Record<string, string> = {
  page: "/room/ignura-now.webp",
  site: "/room/mercy.webp",
  seat: "/work/2026-11/ignaru-canvas-ads.webp",
};

// type frames have their own sizes, so their words stay readable; phones get narrower ones
const SIZE: Partial<Record<Kind, { w: number; h?: number; n?: { w?: number; h?: number } }>> = {
  memoji: { w: 480 },
  about: { w: 760, n: { w: 560 } },
  numbers: { w: 600, n: { w: 520 } },
  roles: { w: 760, n: { w: 560 } },
  price: { w: 600, h: 720, n: { w: 520, h: 680 } },
  contact: { w: 760, h: 480, n: { w: 560, h: 600 } },
};

const piece = (f: Frame, i: number, room: RoomId): Piece => {
  const fixed = SIZE[f.kind];
  return {
    id: f.id,
    name: f.name,
    kind: room === "ads" ? "ad" : f.kind,
    w: fixed?.w ?? Math.round((FRAME_H * f.w) / f.h),
    h: fixed?.h,
    n: fixed?.n,
    gap: room === "ads" && i ? -40 : 0,
    src: f.src,
    poster: f.poster,
    fit: room === "work" && f.kind === "image" ? "top" : undefined,
    screens: f.screens,
    logo: f.logo,
    say: room === "work" ? f.line : "", // only the work gets a line under it; every other frame speaks for itself
    quote: f.quote,
    link: f.links?.[0],
    facts: f.facts,
    price: f.price ? { name: f.name, ...f.price, shot: SHOT[f.price.plan] } : undefined,
  };
};

const of = (id: string) => SECTIONS.find((s) => s.id === id)!.frames;
const room = (frames: Frame[], id: RoomId) => frames.map((f, i) => piece(f, i, id));

// The ads hang as one wall, four small frames high: every fifth one hangs large across two by two, alternating
// top and bottom, and the rest fill the gaps column by column. The walk goes column by column, top to bottom.
const CELL = { w: 480, h: 600 };
const G = 40;
const ROWS = 4;
function hang(list: Piece[]): Piece[] {
  const used = new Set<string>();
  const free = (c: number, r: number) => r < ROWS && !used.has(`${c},${r}`);
  let bigs = 0;
  const placed = list.map((p, i) => {
    const big = i % 5 === 0;
    const span = big ? 2 : 1;
    const rows = big ? (bigs++ % 2 ? [2, 0] : [0, 2]) : [0, 1, 2, 3];
    for (let c = 0; ; c++)
      for (const r of rows) {
        const cells = [];
        for (let dc = 0; dc < span; dc++) for (let dr = 0; dr < span; dr++) cells.push([c + dc, r + dr]);
        if (!cells.every(([cc, rr]) => free(cc, rr))) continue;
        cells.forEach(([cc, rr]) => used.add(`${cc},${rr}`));
        const w = span * CELL.w + (span - 1) * G;
        const h = span * CELL.h + (span - 1) * G;
        return { p: { ...p, w, h, n: undefined, gap: 0, x: c * (CELL.w + G) + w / 2, y: r * (CELL.h + G) + h / 2 }, c, r };
      }
  });
  const H = ROWS * CELL.h + (ROWS - 1) * G;
  return placed
    .sort((a, b) => a!.c - b!.c || a!.r - b!.r)
    .map(({ p }) => ({ ...p, y: p.y! - H / 2 }));
}

export const ROOMS: Record<RoomId, Piece[]> = {
  ads: hang(room(of("ads"), "ads")),
  work: room(of("work"), "work"),
  about: room(of("about"), "about"),
  pricing: room(
    of("pricing").filter((f) => f.kind === "price"),
    "pricing",
  ),
  contact: room(
    of("pricing").filter((f) => f.kind === "contact"),
    "contact",
  ),
};
