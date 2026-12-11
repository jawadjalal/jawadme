// The words and pictures on the home page and /ambitious. Facts only from
// ~/Documents/career/PROOF.md and the captain's site decisions: no client, number or quote that is not there.

import { ADS } from "./ads";
import { BEVEL, CONCEPTS, COSMOS, IGNARU, SITES } from "@/lib/design";

export const HYPJAM = { name: "hypJam", href: "https://hypjam.com", line: "Organic growth for ambitious companies." };

export type Tile = { id: string; src: string; w: number; h: number; alt: string };

/** His other work for the wall, strongest first: product screens, sites, then 3D and Roblox art. */
const WORK = ["site-menufit", "ignaru-canvas", "blade-ball", "site-mercy", "bevel-cathedral", "fish-it", "site-bevel", "ignaru-wall", "cosmos-lantern", "site-tavola", "bevel-tree-golem", "site-lune"];

/** The home wall: his top-ranked 4:5 ads dealt across three rows so the best open every row, with one of his other
 *  pieces after every few ads. */
export const WALL: Tile[][] = (() => {
  const ads = ADS.filter((a) => a.w * 5 === a.h * 4).slice(0, 30);
  const pool = [...SITES, ...CONCEPTS, ...IGNARU, ...COSMOS, ...BEVEL];
  const work = WORK.map((id) => pool.find((d) => d.id === id)!);
  return [0, 1, 2].map((r) => {
    const row: Tile[] = [];
    ads.filter((_, i) => i % 3 === r).forEach((a, i) => {
      row.push({ id: a.id, src: a.sm, w: a.w, h: a.h, alt: a.alt });
      const d = [2, 5, 7, 9].includes(i) ? work[r + 3 * [2, 5, 7, 9].indexOf(i)] : null;
      if (d) row.push({ id: d.id, src: d.src, w: d.w, h: d.h, alt: d.alt });
    });
    return row;
  });
})();

export const TIMELINE = [
  { co: "hypJam", role: "Founder", when: "Now", href: HYPJAM.href, logo: "/jj/logos/hypjam.png", line: "Creator campaigns, run by agents." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", logo: "/jj/logos/menufit.webp", line: "Eat out healthy. 1.5M users, 7-figure MRR." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", logo: "/jj/logos/okara.svg", line: "The AI CMO. 14M views at its launch." },
];

export const AMBITIOUS = {
  title: "Are you ambitious?",
  body: [
    "I'm 15 and I build things in London. Right now that's hypJam: creators post about your company on TikTok, Reels and Shorts, and you pay only for the views that are real.",
    "I got my internship at Okara by using their product for a week, then building and shipping a teardown of it in a day.",
    "That's who I want to talk to. You're building something, you're impatient about it, and you don't wait for permission. Tell me what you're working on and where it's stuck. I'll tell you what I'd do. Fifteen minutes, and you'll know if I'm useful.",
  ],
};
