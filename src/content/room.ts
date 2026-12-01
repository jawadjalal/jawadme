// The rooms you walk through on the home page, built from content/file.ts: the work's order is WORK_ORDER
// there, the ads are his own curation, and every fact lives there once. This file only sizes each frame for
// the wall and splits the rooms. Never his age.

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
  price?: { name: string; big: string; per: string; inc: string[]; cta: string; plan: string };
};

export type RoomId = "work" | "ads" | "about" | "pricing" | "contact";
export const ROOM_IDS: RoomId[] = ["work", "ads", "about", "pricing", "contact"];

// type frames have their own sizes, so their words stay readable; phones get narrower ones
const SIZE: Partial<Record<Kind, { w: number; h?: number; n?: { w?: number; h?: number } }>> = {
  memoji: { w: 480 },
  about: { w: 760, n: { w: 560 } },
  numbers: { w: 600, n: { w: 520 } },
  roles: { w: 760, n: { w: 560 } },
  price: { w: 600, h: 560, n: { w: 520, h: 640 } },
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
    say: room === "ads" ? `${f.name}: ${f.line}` : f.line,
    quote: f.quote,
    link: f.links?.[0],
    facts: f.facts,
    price: f.price ? { name: f.name, ...f.price } : undefined,
  };
};

const of = (id: string) => SECTIONS.find((s) => s.id === id)!.frames;
const room = (frames: Frame[], id: RoomId) => frames.map((f, i) => piece(f, i, id));

export const ROOMS: Record<RoomId, Piece[]> = {
  work: room(of("work"), "work"),
  ads: room(of("ads"), "ads"),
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
