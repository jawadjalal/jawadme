// The home page rooms: every frame on each curved wall, in walking order. Every fact is one Jawad confirmed
// (memory notes jawad-facts-nov9, composer-theo-traction, okara-internship) or is in this repo (content/site.ts).
// Add nothing that isn't true.

import { HALL } from "./ads";

export const FRAME_H = 600; // every frame is this tall in room pixels; widths follow the work's own aspect

export type Kind =
  | "video"
  | "image"
  | "phones"
  | "portrait"
  | "ad"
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
  gap?: number; // space before this frame, added to the room's usual gap
  price?: { name: string; big: string; per: string; lead?: string; inc: string[]; cta: string; plan: string };
};

export type RoomId = "work" | "ads" | "about" | "pricing" | "contact";
export const ROOM_IDS: RoomId[] = ["work", "ads", "about", "pricing", "contact"];

const V = "/room/";

// His ads, the first 36 of his own curation in content/ads.ts (every one he rated 6 or higher, in his order),
// hung closer together than the work.
const ADS_ROOM: Piece[] = HALL.slice(0, 36).map((a, i) => {
  const parts = a.alt.replace(new RegExp(`^${a.campaign}: `), "").split(". ");
  let head: string | null = parts[0].replace(/\.$/, "");
  if (head.length < 8) head = parts.slice(0, 3).join(". "); // "plan. automate. execute."
  if (new RegExp(`^${a.campaign}( concept| ad)?$`).test(head)) head = null;
  return {
    id: "ad-" + a.id,
    name: a.campaign,
    w: Math.round((FRAME_H * a.w) / a.h),
    kind: "ad",
    src: a.src,
    say: head ? `${a.campaign}: ${head.replace(/\.$/, "")}.` : `${a.campaign}.`,
    link: { href: `/w/${a.id}`, label: "open" },
    gap: i ? -40 : 0,
  };
});

export const ROOMS: Record<RoomId, Piece[]> = {
  work: [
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
      id: "ignaru",
      name: "ignaru",
      w: 960,
      kind: "image",
      src: "/work/2026-11/ignaru-canvas-ads.webp",
      say: "ignaru, the design tool i'm building. the real app, an ad set on its canvas.",
      link: { href: "https://ignaru.com", label: "ignaru.com" },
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
      id: "okara",
      name: "okara",
      w: 960,
      kind: "image",
      src: "/okara/credits.webp",
      say: "okara internship, won with this teardown.",
    },
  ],
  ads: ADS_ROOM,
  about: [
    { id: "portrait", name: "me", w: 480, kind: "portrait", src: "/design/jawad.webp", say: "jawad jalal, 15, london." },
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
