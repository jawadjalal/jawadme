// The words and pictures on the home page, /about and /ambitious. Facts only, from his CV, the live site and the repo:
// no client, number or quote that is not there.

import { ADS } from "./ads";
import { BEVEL, CONCEPTS, COSMOS, IGNARU, SITES } from "@/lib/design";

export const HYPJAM = { name: "hypJam", href: "https://hypjam.com", line: "Brands pay creators to make videos about them." };

/** The blanks in the ask, filled in until you write your own: what it is, and where it's stuck. Made up. */
export const EXAMPLES = [
  ["a better umbrella", "the wind"],
  ["a robot chef", "its attitude"],
  ["a bank for teenagers", "their parents"],
  ["a tiny space company", "the space part"],
  ["an app for pigeons", "the thumbs"],
] as const;

/** How the call goes, by the minute. */
export const TEA = [
  { min: 0, line: "You tell me what you're building." },
  { min: 3, line: "I ask annoying questions." },
  { min: 8, line: "I tell you what I'd do first." },
  { min: 15, line: "Tea's gone. You know if I'm useful." },
];

export type Piece = { key: string; href: string; src: string; w: number; h: number; alt: string; name: string; kind: string };

/** The ring, in order round it: his ads with the sites and the 3D set between them. */
const ORDER = [
  "tesla", "site-menufit", "shown-seen", "blade-ball", "outpace-corners", "hyperspell-why", "site-lune", "cisco", "bevel-tree-golem", "simular-walk",
  "cosmos-fan", "asana", "site-mercy", "whop-fly", "fish-it", "lovable-a", "bevel-cathedral", "click-routed", "site-tavola", "subaru", "cosmos-lantern", "launchpoint-fake",
];
const KIND: Record<string, string> = { "site-menufit": "app screens", "site-lune": "site template", "site-mercy": "site", "site-tavola": "site template" };
const cap = (s: string) => s.replace(/(^|\s)\w/g, (c) => c.toUpperCase());

export const RING: Piece[] = ORDER.map((id) => {
  const ad = ADS.find((a) => a.id === id);
  if (ad) return { key: id, href: "/w/" + id, src: ad.sm, w: ad.w, h: ad.h, alt: ad.alt, name: cap(ad.campaign), kind: "spec ad" };
  const d = [...SITES, ...CONCEPTS, ...IGNARU, ...COSMOS, ...BEVEL].find((x) => x.id === id)!;
  return { key: id, href: "/w/" + id, src: `/jj/wall/${id}.webp`, w: d.w, h: d.h, alt: d.alt, name: d.group === "menufit" ? "MenuFit" : cap(d.group), kind: KIND[id] ?? "3D" };
});

type Bit = { t: string; end?: string; ink: string; href: string; see: string; pic?: string; ratio?: string };
export const STORY: (string | Bit)[] = [
  { t: "I live in London", end: ".", ink: "m-bus", href: "/contact", see: "Get in touch" },
  { t: "I ran a 3D team that made swords and monsters", ink: "bevel", href: "/w/cosmos-crossed-blades", see: "See a pair of swords", pic: "/work/d/cosmos-crossed-blades-sm.webp", ratio: "16 / 9" },
  "for Roblox games. ",
  { t: "I redesigned Okara", ink: "okara", href: "https://okara.ai", see: "Okara", pic: "/design/okara-card.webp", ratio: "16 / 10" },
  "without being asked, and got the internship. ",
  { t: "I designed MenuFit", end: ",", ink: "menufit", href: "https://menufit.com", see: "MenuFit", pic: "/work/d/site-menufit-sm.webp", ratio: "16 / 10" },
  "which 1.5 million people use to eat out healthy. ",
  { t: "I still make ads", ink: "pen", href: "/work", see: "See the ads", pic: "/ads/type/lovable-a-480.webp", ratio: "4 / 5" },
  "for companies who never asked for one. ",
  { t: "Now I'm building hypJam", end: ",", ink: "video", href: HYPJAM.href, see: "hypJam" },
  "where brands pay creators to make videos about them.",
];

/** Newest first. `long` is the /about telling. */
export const TIMELINE = [
  { co: "hypJam", role: "Founder", when: "Now", href: HYPJAM.href, ink: "video", line: HYPJAM.line, long: "Brands pay creators to make videos about them. I design it and I build it." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", ink: "menufit", line: "Eat out healthy. 1.5M users, 7-figure MRR.", long: "The app for eating out healthy: 1.5 million users, 7-figure MRR. I designed the screens, light and dark, on iOS and Android." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", ink: "okara", line: "The AI CMO. 14M views at its launch.", long: "I used the free plan for a week, then built and shipped a teardown of it in a day. That was the application." },
  { co: "Bevel and Cosmos Models", role: "Founder", when: "2024 to 2026", href: "https://bevel.team", ink: "bevel", line: "3D art for Blade Ball and Fish It.", long: "A 3D art team for games. We made pieces for Blade Ball and Fish It, which have over 11 billion Roblox visits between them." },
];

export const AMBITIOUS = {
  title: "Are you ambitious?",
  body: [
    "I build things in London. Right now that's hypJam, where brands pay creators to make videos about them.",
    "I got my internship at Okara by using their product for a week, then building and shipping a teardown of it in a day.",
    "That's who I want to talk to. You're building something, you're impatient about it, and you don't wait for permission. Tell me what you're working on and where it's stuck. I'll tell you what I'd do. Fifteen minutes, and you'll know if I'm useful.",
  ],
};
