// The words and pictures on the home page and /ambitious. Facts only from
// ~/Documents/career/PROOF.md and the captain's site decisions: no client, number or quote that is not there.

import { ADS } from "./ads";
import { BEVEL, CONCEPTS, COSMOS, GAMES, IGNARU, SITES } from "@/lib/design";

export const HYPJAM = { name: "hypJam", href: "https://hypjam.com", line: "Organic growth for ambitious companies." };

export type Tile = { key: string; href: string; src: string; w: number; h: number; alt: string };

/** His other work for the wall, strongest first: sites, product design, 3D and Roblox art, his own brands. */
const WORK = [
  "site-menufit", "ignaru-canvas", "blade-ball", "site-mercy", "dd-poster", "bevel-cathedral", "site-tavola", "ignaru-agent", "fish-it", "site-bevel",
  "ignaru-wall", "cosmos-lantern", "site-lune", "dd-king", "bevel-tree-golem", "site-parade", "ignaru-shader", "cosmos-scythe", "site-hyperspell", "bevel-throne-hall",
  "site-ruled", "ignaru-ship", "cosmos-tree-giant", "site-treg", "bevel-library", "site-fxpheno", "ignaru-library", "cosmos-fan", "site-splittingpoint",
];
/** Case covers with no piece of their own: they open their case page. */
const CASES: Tile[] = [
  { key: "ignura", href: "/work/ignura", src: "/jj/wall/ignura.webp", w: 1920, h: 1440, alt: "the ignura studio home page beside a wall of its ads" },
  { key: "ignura-seo", href: "/work/ignura-seo", src: "/jj/wall/ignura-seo.webp", w: 1920, h: 1200, alt: "climb google and ai chats: the ignura seo landing with its pipe and ball machine" },
  { key: "coresrent", href: "/work/coresrent", src: "/jj/wall/coresrent.webp", w: 1440, h: 900, alt: "coresrent, the first screen with its webgl scene" },
  { key: "fracture", href: "/work/fracture", src: "/jj/wall/fracture.webp", w: 1920, h: 1080, alt: "fracture key art: a miner swings at the armoured mole king in a torchlit hall" },
  { key: "fracture-strike", href: "/work/fracture", src: "/jj/wall/fracture-strike.webp", w: 1920, h: 1080, alt: "fracture key art: a miner splits a gold vein, sparks and ore flying" },
];

export const WALL_ROWS = 5;

/** The home wall: every ad in his curation, in its order, dealt across the rows so each row opens with his best,
 *  with his sites, product design, 3D and game art set between them. Other work uses a wall-sized copy in /jj/wall. */
export const WALL: Tile[][] = (() => {
  const pool = [...SITES, ...CONCEPTS, ...IGNARU, ...COSMOS, ...BEVEL, ...GAMES];
  const work: Tile[] = WORK.map((id) => pool.find((d) => d.id === id)!).map((d) => ({ key: d.id, href: "/w/" + d.id, src: `/jj/wall/${d.id}.webp`, w: d.w, h: d.h, alt: d.alt }));
  work.splice(3, 0, CASES[0]);
  work.splice(9, 0, CASES[3]);
  work.splice(14, 0, CASES[1]);
  work.splice(20, 0, CASES[2]);
  work.splice(26, 0, CASES[4]);
  const ads: Tile[] = ADS.map((a) => ({ key: a.id, href: "/w/" + a.id, src: a.sm, w: a.w, h: a.h, alt: a.alt }));
  const rows: Tile[][] = Array.from({ length: WALL_ROWS }, () => []);
  ads.forEach((a, i) => rows[i % WALL_ROWS].push(a));
  work.forEach((t, i) => {
    const row = rows[i % WALL_ROWS], at = 2 + Math.floor(i / WALL_ROWS) * 3;
    row.splice(Math.min(at, row.length), 0, t);
  });
  return rows;
})();

/** The curved carousel: his strongest pieces, one picture each, in the order they should be met. */
export const ARC: Tile[] = (() => {
  const all = WALL.flat();
  const keys = ["ignura", "site-menufit", "ignaru-canvas", "fracture", "site-mercy", "blade-ball", "coresrent", "dd-poster", "bevel-cathedral", "ignaru-agent", "site-tavola", "cosmos-lantern", "fish-it"];
  return keys.map((k) => all.find((t) => t.key === k)).filter((t): t is Tile => !!t);
})();

export const TIMELINE = [
  { co: "hypJam", role: "Founder", when: "Now", href: HYPJAM.href, logo: "/jj/logos/hypjam.png", line: "Creator campaigns, run by agents." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", logo: "/jj/logos/menufit.webp", line: "Eat out healthy. 1.5M users, 7-figure MRR." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", logo: "/jj/logos/okara.svg", line: "The AI CMO. 14M views at its launch." },
];

export const AMBITIOUS = {
  title: "Are you ambitious?",
  body: [
    "I build things in London. Right now that's hypJam: creators post about your company on TikTok, Reels and Shorts, and you pay only for the views that are real.",
    "I got my internship at Okara by using their product for a week, then building and shipping a teardown of it in a day.",
    "That's who I want to talk to. You're building something, you're impatient about it, and you don't wait for permission. Tell me what you're working on and where it's stuck. I'll tell you what I'd do. Fifteen minutes, and you'll know if I'm useful.",
  ],
};
