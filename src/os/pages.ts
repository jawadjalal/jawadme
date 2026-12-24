// The addresses this machine answers to, and what each is called in a tab and in a search result. The server's metadata,
// the address bar and the window's own title all read this list, so they always agree.

import type { AppId } from "./registry";

export type Page = { app: AppId; arg?: string; title: string; line: string; /** a share picture in public/og, when it has its own */ og?: string };

export const PAGES = {
  "/": { app: "alert", title: "Jawad Jalal: ads, websites, apps and 3D", line: "Jawad Jalal designs and builds ads, websites, apps and 3D in London. This is the desktop, drawn in ink: open anything, then book 15 minutes." },
  "/work": { app: "photos", title: "Work by Jawad Jalal: ads, websites and 3D", line: "Every ad, poster, logo, website and 3D model Jawad Jalal has made, on one wall. Hypjam, PostHog, Capy, MenuFit, Blade Ball and more." },
  "/film": { app: "film", title: "The film of jawadjalal.com", line: "A sketched Mac with London behind it, in under a minute. Everything in the film works on the site.", og: "film" },
  "/game": { app: "inkshade", title: "Inkshade, a Roblox game by Jawad Jalal", line: "Climb a tower of living ink with your own Shadow at your side. Jawad Jalal’s game plays in your browser now.", og: "game" },
  "/websites": { app: "compass", title: "Websites designed and built by Jawad Jalal", line: "MenuFit, Ignaru, CoresRent, Bevel, Splitting Point and more: the sites Jawad Jalal has designed and built, with links to the real ones.", og: "websites" },
  "/uses": { app: "tools", title: "The tools Jawad Jalal uses", line: "Claude Code, Ignaru, Capy, Blender and the rest of the toolbox, with something made in each.", og: "uses" },
  "/contact": { app: "calendar", title: "Book a call with Jawad Jalal", line: "A free 15 minute video call with Jawad Jalal. Say what you’re building and where it’s stuck." },
  "/message": { app: "mail", title: "Send Jawad Jalal a message", line: "Write to Jawad Jalal without leaving the site: a chat, a job, an opportunity, or something you’re stuck on." },
  "/blog": { app: "blog", title: "Blog by Jawad Jalal", line: "How Jawad Jalal makes things: a Mac redrawn in ink, a teardown that turned into a job, and design without Figma.", og: "blog" },
  "/about": { app: "notes", arg: "hello", title: "About Jawad Jalal, designer in London", line: "Jawad Jalal designs it, then builds it. Founder of Hypjam. Before that MenuFit, Okara, Ignaru and Bevel." },
  "/about/experience": { app: "notes", arg: "jobs", title: "Where Jawad Jalal has worked", line: "Hypjam, MenuFit, Okara, Ignaru and Bevel: what Jawad Jalal did at each, and when.", og: "experience" },
  "/about/call": { app: "notes", arg: "call", title: "What happens on a call with Jawad Jalal", line: "Fifteen minutes, minute by minute. It takes one cup of tea.", og: "call" },
  "/ambitious": { app: "notes", arg: "ambitious", title: "Are you ambitious? Talk to Jawad Jalal", line: "Tell Jawad Jalal what you’re building and where it’s stuck. 15 minutes, on video." },
  "/about/answers": { app: "notes", arg: "answers", title: "Short answers about Jawad Jalal", line: "Who Jawad Jalal is, what Hypjam and Ignaru are, where Jawad has worked, and how to get in touch.", og: "answers" },
} as const satisfies Record<string, Page>;

export type Path = keyof typeof PAGES;
const LIST = Object.entries(PAGES) as [Path, Page][];

/** Where a program lives, if it has an address. */
export const pathFor = (app: AppId, arg?: string): string | undefined =>
  app === "preview" ? `/w/${arg}` : app === "blog" && arg ? `/blog/${arg}` : LIST.find(([, p]) => p.app === app && (p.arg === undefined || p.arg === (arg ?? "hello")))?.[0];
export const titleFor = (app: AppId, arg?: string): string | undefined => { const p = pathFor(app, arg); return p && p in PAGES ? PAGES[p as Path].title : undefined; };
