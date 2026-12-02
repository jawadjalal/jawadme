// The rooms on the home page, built from content/file.ts: the work's order is WORK_ORDER there, the ads are his
// own curation, and every fact lives there once. This file only hangs each room as one wall. Never his age.

import { SECTIONS, type Fact, type Frame } from "./file";

export const FRAME_H = 600; // every media frame is this tall in room px; its width follows the work's own aspect

export type Kind = Frame["kind"] | "ad";
export type Piece = {
  id: string;
  name: string;
  kind: Kind;
  w: number;
  h?: number;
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
  z?: number; // and this far forward off the wall (room px)
};

// Three rooms, each one screen: the ads, the work, and pricing (with who he is). A scroll moves room to room; a
// click looks closer at one frame, and from there a scroll walks frame by frame.
export type RoomId = "ads" | "work" | "pricing";
export const ROOM_IDS: RoomId[] = ["ads", "work", "pricing"];

// each price shows a real thing of that kind he made
const SHOT: Record<string, string> = {
  page: "/room/ignura-now.webp",
  site: "/room/mercy.webp",
  seat: "/work/2026-11/ignaru-canvas-ads.webp",
};

const piece = (f: Frame, room: RoomId): Piece => ({
    id: f.id,
    name: f.kind === "memoji" ? "about" : f.name,
    kind: room === "ads" ? "ad" : f.kind,
    w: Math.round((FRAME_H * f.w) / f.h),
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
});

const of = (id: string) => SECTIONS.find((s) => s.id === id)!.frames;
const room = (frames: Frame[], id: RoomId) => frames.map((f) => piece(f, id));

// Every room hangs as one wall, so each one is a single screen. The ads hang four small frames high, every fifth
// one large across two by two, alternating top and bottom. The work hangs three high with the lead piece large.
// Pricing hangs in one row (two by two on phones). The walk goes column by column, top to bottom.
// gy is the space between rows: walls whose frames carry a name over them leave room for it
type Hang = { rows: number; cell: { w: number; h: number }; big?: (i: number) => boolean; gy?: number };
const G = 40;
function hang(list: Piece[], { rows: ROWS, cell: CELL, big: isBig = () => false, gy: GY = G }: Hang): Piece[] {
  const used = new Set<string>();
  const free = (c: number, r: number) => r < ROWS && !used.has(`${c},${r}`);
  let bigs = 0;
  const placed = list.map((p, i) => {
    const big = isBig(i);
    const span = big ? 2 : 1;
    const rows = big ? (bigs++ % 2 ? [ROWS - 2, 0] : [0, ROWS - 2]) : [...Array(ROWS).keys()];
    for (let c = 0; ; c++)
      for (const r of rows) {
        const cells = [];
        for (let dc = 0; dc < span; dc++) for (let dr = 0; dr < span; dr++) cells.push([c + dc, r + dr]);
        if (!cells.every(([cc, rr]) => free(cc, rr))) continue;
        cells.forEach(([cc, rr]) => used.add(`${cc},${rr}`));
        const w = span * CELL.w + (span - 1) * G;
        const h = span * CELL.h + (span - 1) * GY;
        return { p: { ...p, w, h, x: c * (CELL.w + G) + w / 2, y: r * (CELL.h + GY) + h / 2 }, c, r };
      }
  });
  const H = ROWS * CELL.h + (ROWS - 1) * GY;
  return placed
    .sort((a, b) => a!.c - b!.c || a!.r - b!.r)
    .map(({ p }) => ({ ...p, y: p.y! - H / 2 }));
}

const ADS = room(of("ads"), "ads");
const WORK = room(of("work"), "work");
// who he is, then the three prices; the old about, numbers, roles and contact frames are folded into the first
const PRICING = room(
  [...of("about").filter((f) => f.kind === "memoji"), ...of("pricing").filter((f) => f.kind === "price")],
  "pricing",
);
const ad = { rows: 4, cell: { w: 480, h: 600 }, big: (i: number) => i % 5 === 0 };
const work = { w: 640, h: 400 };

// Pricing is placed by hand, so it reads as one offer, not a row of equal cards: who he is, then the seat on a
// team as the large frame with a picture, then a page and a site as type, smaller, stacked. Phones: two columns.
const [me, page, site, seat] = PRICING;
const at = (p: Piece, x: number, y: number, w: number, h: number, z = 0): Piece => ({ ...p, x, y, w, h, z });
// the seat stands a little forward of the wall (which also keeps Chrome from hiding its name behind the first frame)
const pricing = [
  at(me, 300, 0, 600, 720),
  at(seat, 1190, 0, 1060, 720, 30),
  at(page, 2040, -190, 560, 340),
  at(site, 2040, 190, 560, 340),
];
// phones: who he is and the seat side by side, then a page and a site under them
const pricingNarrow = [at(me, 300, -225, 600, 720), at(page, 300, 415, 600, 340), at(seat, 940, -225, 600, 720), at(site, 940, 415, 600, 340)];

export const ROOMS: Record<RoomId, Piece[]> = {
  ads: hang(ADS, ad),
  work: hang(WORK, { rows: 3, cell: work, big: (i) => i === 0, gy: 110 }),
  pricing,
};
// phones: the work three high with no large frame, so a column fits the screen
export const ROOMS_NARROW: Record<RoomId, Piece[]> = {
  ads: ROOMS.ads,
  work: hang(WORK, { rows: 3, cell: work, gy: 110 }),
  pricing: pricingNarrow,
};
