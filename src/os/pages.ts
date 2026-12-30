// The addresses this machine answers to, and what each is called in a tab and in a search result. The server's metadata,
// the address bar, the links and the sitemap all read this list, so they always agree. No imports: it travels to the browser.

import type { AppId } from "./registry";

export type Page = { app: AppId; arg?: string; title: string; line: string };

export const PAGES = {
  "/": { app: "alert", title: "Jawad Jalal: ads, websites, apps and 3D", line: "Jawad Jalal designs and builds ads, websites, apps and 3D in London. Founder of Hypjam. A sketched Mac you can open, then book 15 minutes." },
  "/work": { app: "photos", title: "Work by Jawad Jalal: games, ads, websites and 3D", line: "Games, ads, posters, logos, websites and 3D by Jawad Jalal, on one wall. Hypjam, PostHog, Capy, MenuFit, Blade Ball and more." },
  "/games": { app: "studio", title: "Powerless, Magnitude and Roblox art by Jawad Jalal", line: "Play my browser games Powerless and Magnitude. See my 3D work for Roblox and the work of Bevel, the art team I founded." },
  "/websites": { app: "compass", title: "Websites designed and built by Jawad Jalal", line: "MenuFit, Ignaru, CoresRent, Bevel and more: the sites Jawad Jalal has designed and built, with links to the real ones." },
  "/uses": { app: "tools", title: "The tools Jawad Jalal uses", line: "Claude Code, Ignaru, Capy, Blender and the rest of Jawad Jalal’s toolbox, with something made in each." },
  "/contact": { app: "calendar", title: "Book a call with Jawad Jalal", line: "A free 15 minute video call with Jawad Jalal. Say what you’re building and where it’s stuck." },
  "/message": { app: "mail", title: "Send Jawad Jalal a message", line: "Write to Jawad Jalal without leaving the site: a chat, a job, an opportunity, or something you’re stuck on." },
  "/resume": { app: "resume", title: "Jawad Jalal’s resume: design engineer and founder", line: "Jawad Jalal, design engineer and founder in London: Hypjam, Ignaru, Ignura, MenuFit, Okara and Bevel. Read it or download the PDF." },
  "/about": { app: "notes", arg: "hello", title: "About Jawad Jalal, designer and founder in London", line: "Jawad Jalal designs it, then builds it. Founder of Hypjam. Before that MenuFit, Okara, Ignaru and Bevel." },
  "/about/experience": { app: "notes", arg: "jobs", title: "Where Jawad Jalal has worked", line: "Hypjam, MenuFit, Okara, Ignaru and Bevel: what Jawad Jalal did at each, and when." },
  "/about/call": { app: "notes", arg: "call", title: "What happens on a call with Jawad Jalal", line: "Fifteen minutes with Jawad Jalal, minute by minute. It takes one cup of tea." },
  "/about/answers": { app: "notes", arg: "answers", title: "Short answers about Jawad Jalal", line: "Who Jawad Jalal is, what Hypjam and Ignaru are, where Jawad has worked, and how to get in touch." },
  "/ambitious": { app: "notes", arg: "ambitious", title: "Are you ambitious? Talk to Jawad Jalal", line: "Tell Jawad Jalal what you’re building and where it’s stuck. 15 minutes, on video." },
} as const satisfies Record<string, Page>;

export type Path = keyof typeof PAGES;
const LIST = Object.entries(PAGES) as [Path, Page][];

/** The address of exactly this, if it has one: what a link points at. */
export const linkFor = (app: AppId, arg?: string): string | undefined => LIST.find(([, p]) => p.app === app && p.arg === arg)?.[0] ?? (arg === undefined ? LIST.find(([, p]) => p.app === app)?.[0] : undefined);
/** What the address bar says while this is in front: its own address, or its program's. */
export const pathFor = (app: AppId, arg?: string): string | undefined => (app === "preview" ? `/w/${arg}` : linkFor(app, arg) ?? linkFor(app));
export const titleFor = (app: AppId, arg?: string): string | undefined => { const p = pathFor(app, arg); return p && p in PAGES ? PAGES[p as Path].title : undefined; };
