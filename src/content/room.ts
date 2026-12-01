// The home page rooms: every frame on each curved wall, in walking order. Every fact is one Jawad confirmed
// (memory notes jawad-facts-nov9, composer-theo-traction, okara-internship) or is in this repo (content/site.ts).
// Add nothing that isn't true.

export const FRAME_H = 600; // every frame is this tall in room pixels; widths follow the work's own aspect

export type Kind =
  | "title"
  | "video"
  | "image"
  | "phones"
  | "portrait"
  | "about"
  | "numbers"
  | "roles"
  | "price"
  | "contact";

export type Piece = {
  id: string;
  name: string;
  w: number; // width at FRAME_H
  kind: Kind;
  src?: string; // video base path (no extension) or image path
  poster?: string;
  fit?: "top";
  screens?: string[];
  say: string; // what the agent line says when you arrive at this frame
  quote?: { text: string; by: string };
  link?: { href: string; label: string };
  h?: number; // height when not FRAME_H
  n?: { w?: number; h?: number }; // size on phones
  price?: { name: string; big: string; per: string; lead?: string; inc: string[]; cta: string; plan: string };
};

export type RoomId = "work" | "about" | "pricing" | "contact";
export const ROOM_IDS: RoomId[] = ["work", "about", "pricing", "contact"];

const V = "/room/";
const spec = (id: string, brand: string, src: string): Piece => ({
  id,
  name: `${brand} ad`,
  w: 480,
  kind: "image",
  src,
  say: `spec ad for ${brand}, posted on x.`,
  link: { href: "/work", label: "all my ads" },
});

export const ROOMS: Record<RoomId, Piece[]> = {
  work: [
    {
      id: "jawad",
      name: "jawad jalal",
      w: 960,
      n: { w: 600 },
      kind: "title",
      say: "jawad jalal. 15. agent interfaces, designed and built.",
    },
    {
      id: "ignaru",
      name: "ignaru",
      w: 960,
      kind: "image",
      src: V + "ignaru.webp",
      fit: "top",
      say: "ignaru, the design tool i'm building.",
      link: { href: "https://ignaru.com", label: "ignaru.com" },
    },
    {
      id: "composer",
      name: "composer",
      w: 1067,
      kind: "video",
      src: V + "composer",
      poster: V + "composer.jpg",
      say: "composer, open source. 23.9k views on x.",
      quote: { text: "This is the type of post that should get you a job imo", by: "theo, replying on x" },
      link: { href: "https://x.com/jawadjalal/status/2126791358937747627", label: "view on x" },
    },
    {
      id: "uimaxxer",
      name: "uimaxxer",
      w: 960,
      kind: "image",
      src: V + "uimaxxer.webp",
      fit: "top",
      say: "uimaxxer, react components for agent apps.",
      link: { href: "https://uimaxxer.com", label: "uimaxxer.com" },
    },
    {
      id: "ignura",
      name: "ignura",
      w: 960,
      kind: "image",
      src: V + "ignura.webp",
      fit: "top",
      say: "ignura in october: automated geo and seo.",
      link: { href: "/work/ignura-seo", label: "the case" },
    },
    {
      id: "wayari",
      name: "wayari",
      w: 960,
      kind: "image",
      src: V + "wayari.webp",
      fit: "top",
      say: "wayari.com, built for self-improving coding agents.",
      link: { href: "https://wayari.com", label: "wayari.com" },
    },
    {
      id: "mercy",
      name: "mercy",
      w: 960,
      kind: "image",
      src: V + "mercy.webp",
      fit: "top",
      say: "mercy, designed and built.",
      link: { href: "https://mercy-perps.vercel.app", label: "the site" },
    },
    {
      id: "sidebar",
      name: "captain sidebar",
      w: 1067,
      kind: "video",
      src: V + "sidebar",
      poster: V + "sidebar.jpg",
      say: "captain sidebar, open source.",
      link: { href: "https://captain-sidebar.vercel.app", label: "try it" },
    },
    {
      id: "transcript",
      name: "transcript",
      w: 1067,
      kind: "video",
      src: V + "transcript",
      poster: V + "transcript.jpg",
      say: "transcript, open source.",
      link: { href: "https://captain-transcript.vercel.app", label: "try it" },
    },
    {
      id: "shaders",
      name: "shader creator",
      w: 1067,
      kind: "video",
      src: V + "shaders",
      poster: V + "shaders.jpg",
      say: "shader creator, open source.",
      link: { href: "https://captain-shaders.vercel.app", label: "try it" },
    },
    {
      id: "palette",
      name: "palette creator",
      w: 1067,
      kind: "video",
      src: V + "palette",
      poster: V + "palette.jpg",
      say: "palette creator, open source.",
      link: { href: "https://palette-for-agents.vercel.app", label: "try it" },
    },
    {
      id: "menufit",
      name: "menufit",
      w: 880,
      kind: "phones",
      screens: ["/menufit/today-light.webp", "/menufit/the-hack-light.webp", "/menufit/your-week-light.webp"],
      say: "menufit, product designer. 1.5m people use it.",
      link: { href: "https://menufit.com", label: "menufit.com" },
    },
    {
      id: "okara",
      name: "okara",
      w: 960,
      kind: "image",
      src: "/okara/credits.webp",
      say: "okara internship, won with this teardown.",
    },
    spec("ad-whop", "whop", "/ads/best/whop-fly.webp"),
    spec("ad-shown", "shown media", "/ads/best/shown-told.webp"),
    spec("ad-cursor", "cursor", "/ads/best/cursor-review.webp"),
    spec("ad-dreamstate", "dreamstate", "/ads/best/dreamstate-found.webp"),
  ],
  about: [
    { id: "portrait", name: "me", w: 480, kind: "portrait", src: V + "portrait.webp", say: "jawad jalal, 15, london." },
    {
      id: "about",
      name: "about",
      w: 760,
      n: { w: 560 },
      kind: "about",
      say: "i design it and build it.",
    },
    {
      id: "numbers",
      name: "in numbers",
      w: 600,
      n: { w: 520 },
      kind: "numbers",
      say: "in numbers.",
    },
    {
      id: "roles",
      name: "experience",
      w: 760,
      n: { w: 560 },
      kind: "roles",
      say: "where i've worked.",
    },
  ],
  pricing: [
    {
      id: "page",
      name: "a page",
      w: 600,
      h: 560,
      n: { w: 520, h: 640 },
      kind: "price",
      say: "a page, from $3.5k.",
      price: {
        name: "a page",
        big: "$3.5k+",
        per: "per project",
        inc: [
          "the design and the code, both by me",
          "you approve the live page, not a mockup",
          "motion where it earns its place",
          "copy edited with you",
          "shipped on your domain",
        ],
        cta: "start a page",
        plan: "page",
      },
    },
    {
      id: "site",
      name: "a site",
      w: 600,
      h: 560,
      n: { w: 520, h: 640 },
      kind: "price",
      say: "a site, from $7k.",
      price: {
        name: "a site",
        big: "$7k+",
        per: "per project",
        inc: [
          "every page, built in next.js",
          "a cms your team can edit",
          "a component system in your repo",
          "case studies or a blog",
          "analytics wired in",
        ],
        cta: "start a site",
        plan: "site",
      },
    },
    {
      id: "seat",
      name: "a seat on your team",
      w: 600,
      h: 560,
      n: { w: 520, h: 640 },
      kind: "price",
      say: "a seat on your team, from $4.5k a month.",
      price: {
        name: "a seat on your team",
        big: "$4.5k+",
        per: "a month",
        inc: [
          "product screens, designed and built",
          "agent ui: composers, sidebars, transcripts",
          "launch pages and ads",
          "in your slack and your repo",
          "stop with a month's notice",
        ],
        cta: "book 15 minutes",
        plan: "seat",
      },
    },
  ],
  contact: [
    {
      id: "contact",
      name: "book a call",
      w: 760,
      h: 480,
      n: { w: 560, h: 600 },
      kind: "contact",
      say: "book 15 minutes.",
    },
  ],
};
