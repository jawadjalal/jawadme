// The home page is a design file: sections of frames on a dark canvas, a layers panel on the left and an
// inspector on the right. Every fact here is one Jawad confirmed (memory notes, content/site.ts TIMELINE,
// content/ads.ts) or is on the work's own live site. Add nothing that isn't true, and never his age.

import { HALL } from "./ads";

export type Kind = "video" | "image" | "phones" | "memoji" | "about" | "numbers" | "roles" | "price" | "contact";

export type Fact = { k: string; v: string };
export type Frame = {
  id: string;
  name: string;
  kind: Kind;
  /** the frame's own size in px, shown in the selection badge and used for its aspect */
  w: number;
  h: number;
  src?: string; // image path, or video base path (no extension)
  poster?: string;
  screens?: string[];
  /** a page that may be framed live (no x-frame-options or frame-ancestors on it), shown once selected */
  live?: string;
  logo?: string;
  line: string; // one line for the inspector
  facts?: Fact[];
  quote?: { text: string; by: string };
  links?: { href: string; label: string }[];
  price?: { big: string; per: string; inc: string[]; cta: string; plan: string };
  /** how wide it sits in its section: full row, half, or one ad cell (big takes four) */
  span?: "full" | "half" | "ad" | "big";
};
export type Section = { id: "work" | "ads" | "about" | "pricing"; name: string; frames: Frame[] };

const V = "/room/";
const L = "/logos/";

// Every work frame. Their order on the page is WORK_ORDER below, not this list.
const PIECES: Frame[] = [
  {
    id: "ignura",
    name: "ignura",
    kind: "image",
    w: 1440,
    h: 900,
    src: V + "ignura-now.webp",
    logo: L + "ignura.png",
    span: "full",
    line: "my design studio: ads and brands people stop for, made by hand from a company's own site.",
    facts: [
      { k: "role", v: "founder" },
      { k: "type", v: "design studio" },
      { k: "on the site", v: "39 ads, 9 brand studies, 8 posters" },
      { k: "years", v: "2026 to now" },
    ],
    links: [{ href: "https://ignura.com", label: "ignura.com" }],
  },
  {
    id: "wayari",
    name: "wayari",
    kind: "image",
    w: 1440,
    h: 900,
    src: V + "wayari.webp",
    live: "https://wayari.com",
    logo: L + "wayari.svg",
    span: "full",
    line: "the site for wayari, built for self-improving coding agents.",
    facts: [
      { k: "type", v: "website" },
      { k: "role", v: "design and build" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://wayari.com", label: "wayari.com" }],
  },
  {
    id: "composer",
    name: "composer",
    kind: "video",
    w: 1440,
    h: 810,
    src: V + "composer",
    poster: V + "composer.jpg",
    live: "/composer/demo",
    span: "half",
    line: "an open-source composer for agent apps. 23.9k views on x.",
    facts: [
      { k: "type", v: "open source" },
      { k: "role", v: "design and code" },
      { k: "views on x", v: "23.9k" },
      { k: "year", v: "2026" },
    ],
    quote: { text: "This is the type of post that should get you a job imo", by: "theo, replying on x" },
    links: [
      { href: "/composer", label: "docs" },
      { href: "https://x.com/jawadjalal/status/2126791358937747627", label: "the post on x" },
    ],
  },
  {
    id: "sidebar",
    name: "captain sidebar",
    kind: "video",
    w: 1440,
    h: 810,
    src: V + "sidebar",
    poster: V + "sidebar.jpg",
    live: "https://captain-sidebar.vercel.app",
    span: "half",
    line: "an agent sidebar for react apps. open source.",
    facts: [
      { k: "type", v: "open source" },
      { k: "role", v: "design and code" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://captain-sidebar.vercel.app", label: "try it" }],
  },
  {
    id: "transcript",
    name: "transcript",
    kind: "video",
    w: 1440,
    h: 810,
    src: V + "transcript",
    poster: V + "transcript.jpg",
    live: "https://captain-transcript.vercel.app",
    span: "half",
    line: "an agent chat transcript in typescript, with a shadcn registry. open source.",
    facts: [
      { k: "type", v: "open source" },
      { k: "role", v: "design and code" },
      { k: "built with", v: "typescript, ai sdk" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://captain-transcript.vercel.app", label: "try it" }],
  },
  {
    id: "palette",
    name: "palette creator",
    kind: "video",
    w: 1440,
    h: 810,
    src: V + "palette",
    poster: V + "palette.jpg",
    live: "https://palette-for-agents.vercel.app",
    span: "half",
    line: "colour ramps for agent apps. open source.",
    facts: [
      { k: "type", v: "open source" },
      { k: "role", v: "design and code" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://palette-for-agents.vercel.app", label: "try it" }],
  },
  {
    id: "uimaxxer",
    name: "uimaxxer",
    kind: "image",
    w: 1440,
    h: 900,
    src: V + "uimaxxer-canvas.webp",
    logo: L + "uimaxxer.svg",
    span: "full",
    line: "my react components for agent apps. this is the new build, a canvas where every component can be inspected and tuned.",
    facts: [
      { k: "type", v: "component library" },
      { k: "role", v: "design and code" },
      { k: "built with", v: "react" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://uimaxxer.com", label: "uimaxxer.com" }],
  },
  {
    id: "shaders",
    name: "shader creator",
    kind: "video",
    w: 1440,
    h: 810,
    src: V + "shaders",
    poster: V + "shaders.jpg",
    live: "https://captain-shaders.vercel.app",
    span: "half",
    line: "a photo and one effect, as a shader. open source.",
    facts: [
      { k: "type", v: "open source" },
      { k: "role", v: "design and code" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://captain-shaders.vercel.app", label: "try it" }],
  },
  {
    id: "mercy",
    name: "mercy",
    kind: "image",
    w: 1440,
    h: 900,
    src: V + "mercy.webp",
    live: "https://mercy-perps.vercel.app",
    span: "half",
    line: "a site for mercy, designed and built in astro.",
    facts: [
      { k: "type", v: "website" },
      { k: "role", v: "design and build" },
      { k: "built with", v: "astro" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://mercy-perps.vercel.app", label: "the site" }],
  },
  {
    id: "menufit",
    name: "menufit",
    kind: "phones",
    w: 1440,
    h: 900,
    screens: ["/menufit/today-light.webp", "/menufit/the-hack-light.webp", "/menufit/your-week-light.webp"],
    logo: L + "menufit.png",
    span: "full",
    line: "the app for eating out healthy, used by 1.5 million people. i was its product designer.",
    facts: [
      { k: "role", v: "product designer" },
      { k: "people using it", v: "1.5 million" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://menufit.com", label: "menufit.com" }],
  },
  {
    id: "ignaru",
    name: "ignaru",
    kind: "image",
    w: 1600,
    h: 1000,
    src: "/work/2026-11/ignaru-canvas-ads.webp",
    logo: L + "ignaru.png",
    span: "half",
    line: "the design tool i'm building: design and code on one canvas. this is the real app, an ad set on its canvas.",
    facts: [
      { k: "type", v: "product" },
      { k: "role", v: "founder, design and code" },
      { k: "year", v: "2026" },
    ],
    links: [{ href: "https://ignaru.com", label: "ignaru.com" }],
  },
  {
    id: "ignura-geo",
    name: "ignura, october",
    kind: "image",
    w: 1440,
    h: 900,
    src: V + "ignura.webp",
    logo: L + "ignura.png",
    span: "half",
    line: "ignura's site in october, when it sold automated geo and seo.",
    facts: [
      { k: "role", v: "founder" },
      { k: "type", v: "design studio" },
      { k: "years", v: "2026 to now" },
    ],
    links: [
      { href: "/work/ignura-seo", label: "the case" },
      { href: "https://ignura.com", label: "ignura.com" },
    ],
  },
  {
    id: "okara",
    name: "okara",
    kind: "image",
    w: 1600,
    h: 1000,
    src: "/okara/credits.webp",
    logo: L + "okara.png",
    span: "full",
    line: "the ai cmo. i won a product development internship there with this teardown.",
    facts: [
      { k: "role", v: "product development intern" },
      { k: "year", v: "2026" },
      { k: "launch", v: "14m views" },
    ],
    links: [{ href: "https://okara.ai", label: "okara.ai" }],
  },
];

// The work's order, first frame to last. To lead with another piece, move its id to the top: when the new
// uimaxxer is finished and live, "uimaxxer" goes first (Jawad, 1 Dec).
export const WORK_ORDER = [
  "ignura",
  "wayari",
  "composer",
  "sidebar",
  "transcript",
  "palette",
  "uimaxxer",
  "shaders",
  "mercy",
  "menufit",
  "ignaru",
  "ignura-geo",
  "okara",
];
const WORK: Frame[] = WORK_ORDER.map((id) => {
  const f = PIECES.find((p) => p.id === id);
  if (!f) throw new Error(`WORK_ORDER names a frame that doesn't exist: ${id}`);
  return f;
});

// His ads: the first 36 of his own curation in content/ads.ts (every one he rated 6 or higher, in his order).
// Every sixth hangs large, so the wall reads as hung, not tiled.
const ADS: Frame[] = HALL.slice(0, 36).map((a, i) => {
  const parts = a.alt.replace(new RegExp(`^${a.campaign}: `), "").split(". ");
  let head: string | null = parts[0].replace(/\.$/, "");
  if (head.length < 8) head = parts.slice(0, 3).join(". ");
  if (new RegExp(`^${a.campaign}( concept| ad)?$`).test(head)) head = null;
  return {
    id: "ad-" + a.id,
    name: a.campaign,
    kind: "image",
    w: a.w,
    h: a.h,
    src: a.src,
    span: i % 6 === 0 ? "big" : "ad",
    line: head ? `"${head.replace(/\.$/, "")}."` : `an ad for ${a.campaign}.`,
    facts: [
      { k: "brand", v: a.campaign },
      { k: "type", v: a.spec ? "independent concept" : "brand work" },
      { k: "role", v: "idea, art direction, design" },
    ],
    links: [{ href: `/w/${a.id}`, label: "open full size" }],
  };
});

const ABOUT: Frame[] = [
  {
    id: "me",
    name: "me",
    kind: "memoji",
    w: 900,
    h: 1100,
    src: "/design/jawad-memoji.webp",
    span: "half",
    line: "jawad jalal, design engineer in london.",
    facts: [
      { k: "based in", v: "london" },
      { k: "does", v: "design, then the code" },
    ],
    links: [
      { href: "https://x.com/jawadjalal", label: "x.com/jawadjalal" },
      { href: "/jawad-jalal-cv.pdf", label: "cv" },
    ],
  },
  {
    id: "about",
    name: "about",
    kind: "about",
    w: 900,
    h: 1100,
    span: "half",
    line: "i design interfaces for agent apps, then build them in react.",
  },
  {
    id: "numbers",
    name: "in numbers",
    kind: "numbers",
    w: 900,
    h: 600,
    span: "half",
    line: "two numbers.",
  },
  {
    id: "roles",
    name: "experience",
    kind: "roles",
    w: 900,
    h: 600,
    span: "half",
    line: "where i've worked.",
  },
];

const price = (id: string, name: string, big: string, per: string, inc: string[], cta: string): Frame => ({
  id,
  name,
  kind: "price",
  w: 600,
  h: 720,
  span: "ad",
  line: `${name}, from ${big.replace("+", "")} ${per}.`,
  price: { big, per, inc, cta, plan: id },
});

const PRICING: Frame[] = [
  price(
    "page",
    "a page",
    "$3.5k+",
    "per project",
    ["the design and the code, both by me", "you approve the live page, not a mockup", "motion where it earns its place", "copy edited with you", "shipped on your domain"],
    "start a page",
  ),
  price(
    "site",
    "a site",
    "$7k+",
    "per project",
    ["every page, built in next.js", "a cms your team can edit", "a component system in your repo", "case studies or a blog", "analytics wired in"],
    "start a site",
  ),
  price(
    "seat",
    "a seat on your team",
    "$4.5k+",
    "a month",
    ["product screens, designed and built", "agent ui: composers, sidebars, transcripts", "launch pages and ads", "in your slack and your repo", "stop with a month's notice"],
    "book 15 minutes",
  ),
  {
    id: "contact",
    name: "book a call",
    kind: "contact",
    w: 600,
    h: 720,
    span: "ad",
    line: "15 minutes, on video.",
    links: [{ href: "/cal", label: "book a call" }],
  },
];

export const SECTIONS: Section[] = [
  { id: "work", name: "work", frames: WORK },
  { id: "ads", name: "ads", frames: ADS },
  { id: "about", name: "about", frames: ABOUT },
  { id: "pricing", name: "pricing", frames: PRICING },
];

export const ALL = SECTIONS.flatMap((s) => s.frames.map((f) => ({ ...f, section: s.id })));
export const BOOK = "/cal";
