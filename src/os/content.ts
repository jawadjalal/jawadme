// The words and files on the machine. Facts only, from the CV, the live site and the repo: no client, number or quote
// that is not there already.

import { ADS } from "@/content/ads";
import booking from "@/content/booking.json";
import { BEVEL, CONCEPTS, COSMOS, IGNARU, SITES, type DesignPiece } from "@/lib/design";

export const BOOK = booking.link;
export const EMAIL = "hijawadjalal@gmail.com";
export const LINKS = {
  x: "https://x.com/jawadjalal",
  github: "https://github.com/jawadjalal",
  linkedin: "https://www.linkedin.com/in/jawad-jalal-designs",
  instagram: "https://www.instagram.com/j.awadjalal/",
  youtube: "https://www.youtube.com/@jawadmakes",
  tiktok: "https://www.tiktok.com/@jawadmakes",
} as const;

export type Folder = "hypjam" | "branding" | "posters" | "logos" | "ads" | "sites" | "3d" | "ignaru";
export type File = { id: string; folder: Folder; name: string; line: string; alt: string; src: string; sm: string; w: number; h: number; by: string };

const cap = (s: string) => s.replace(/(^|\s)\w/g, (c) => c.toUpperCase());
const BRANDS: Record<string, string> = { menufit: "MenuFit", spacex: "SpaceX", hyperspell: "Hyperspell", "fish it!": "Fish It!", nike: "Nike", whoop: "WHOOP" };
export const brand = (s: string) => BRANDS[s] ?? cap(s);
export const sentence = (t: string) => t.replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase());

const seen: Record<string, number> = {};
const named = (s: string, folder: Folder) => { const k = `${folder} ${s}`; return (seen[k] = (seen[k] ?? 0) + 1) > 1 ? `${s} ${seen[k]}` : s; };
const piece = (folder: Folder, by: (d: DesignPiece) => string) => (d: DesignPiece): File => ({
  id: d.id, folder, name: named(folder === "3d" && d.group !== "blade ball" && d.group !== "fish it!" ? sentence(d.line) : folder === "ignaru" ? sentence(d.line) : brand(d.group), folder),
  line: sentence(d.line), alt: sentence(d.alt), src: d.src, sm: d.sm, w: d.w, h: d.h, by: by(d),
});

/** Pictures that have no list of their own elsewhere: [file, name, line, width, height], in the order they hang. */
type Row = [id: string, name: string, line: string, w: number, h: number];
const hang = (folder: Folder, dir: string, by: (id: string) => string, rows: Row[]) => rows.map(([id, name, line, w, h]): File => ({ id: folder === "logos" ? `logo-${id}` : id, folder, name, line, alt: `${name}. ${line}`, src: `/work/${dir}/${id}.webp`, sm: `/work/${dir}/${id}-sm.webp`, w, h, by: by(id) }));

const HYPJAM: Row[] = [
  ["film-it", "Film it", "A projector throwing light. The light is just paper.", 1500, 788],
  ["brick-camera", "The camera", "Before it was ink, it was bricks.", 1200, 1200],
  ["doomscroll", "Doomscroll", "The card for the home page.", 1500, 788],
  ["brick-works", "The works", "A brief goes in. Videos come out.", 1200, 1200],
  ["brief-in", "Brief in", "A clapperboard, for brands.", 1500, 788],
  ["ink-camera", "The camera, in ink", "The same bricks, drawn with a pen.", 1500, 1200],
  ["app-screens", "The app", "Three screens from the App Store set.", 1500, 1125],
  ["brick-tiles", "Two videos", "Yellow and red, as bricks.", 1200, 1200],
  ["per-view", "Per real view", "Coins, stacked.", 1500, 788],
  ["real-views", "Only real views", "One bright idea.", 1500, 788],
  ["mint-landing", "The green one", "An older landing page.", 1440, 900],
];
const POSTERS: Row[] = [
  ["capyhack-homescreen-empty-slot", "Capy, the empty slot", "One app tile is missing. It could be yours.", 960, 1200],
  ["jam-books", "Jam", "What AI reads before it answers, on the spines of four old books.", 960, 1200],
  ["capyhack-blue-one-eighty", "Capy, one eighty", "180 builders, drawn in app tiles.", 960, 1200],
  ["mastra-n13-ad2", "Mastra", "Lightning in their orange, across one phrase.", 960, 1200],
  ["capyhack-manga-by-dinner", "Capy, by dinner", "Ship it to a real phone by dinner.", 960, 1200],
  ["posthog-n13-ad1", "PostHog", "A real till that reads 000.00.", 960, 1200],
  ["boat-hire", "boat.dev", "A boat hut with a price per hour.", 960, 1200],
  ["capy-manga", "Capy, a page of manga", "Pile on the tickets.", 960, 1200],
  ["wonder-ships", "Wonder", "What you design is what ships.", 880, 1100],
  ["offense-key", "Offense", "The key is under the mat. Scan for secrets.", 960, 1200],
  ["rainbrand-press", "Rainbrand", "A real offset press, inked in their five colours.", 1600, 900],
  ["shown-eye", "Shown Media", "One job. Get you seen.", 960, 1200],
  ["jam-flags", "Jam, flagged", "Every page each answer cites.", 960, 1200],
  ["mastra-lightning", "Mastra, wide", "Your agents can now respond to real-world events.", 1600, 900],
  ["posthog-n13-ad3", "PostHog, terminal", "An empty terminal hall, lit in their orange.", 960, 1200],
  ["capyhack-manga-ten-to-six", "Capy, ten to six", "A hackathon day, as manga.", 960, 1200],
  ["instabox-midrun", "InstaBox", "Fork a machine, mid-run.", 1600, 900],
  ["boat-fork", "boat.dev, forked", "Two identical boats on blue water.", 960, 1200],
  ["rainbrand-n13-ad3", "Rainbrand, for agents", "Your brands, ready for agents.", 960, 1200],
  ["capyhack-blue-request", "Capy, on request", "The blue one from the hackathon set.", 960, 1200],
  ["offense-swarm", "Offense, the swarm", "A red swarm over a desert at night.", 960, 1200],
  ["dreamstate-receipt", "Dreamstate", "Tools you stop paying for, as a receipt.", 960, 1200],
  ["standout-door", "Standout", "A green door in a hedge.", 960, 1200],
  ["superlog-missing", "Superlog", "A stack of numbered logs with one gap.", 960, 1200],
];
const BRANDING: Row[] = [
  ["outpace-board", "Outpace Studios", "Their orange, as a running track.", 1600, 900],
  ["fishaudio-board", "Fish Audio", "Engraved fish and an ear, in lilac and coral.", 1600, 900],
  ["launchpoint-brand", "Launchpoint", "Fine lines drawn into one flare.", 960, 960],
  ["bd-boat-system-cover", "boat.dev hackathon", "One event, one system.", 1600, 900],
  ["bd-boat-system-01", "boat.dev, the grid", "The poster, measured.", 1080, 1350],
  ["bd-boat-system-02", "boat.dev, the badges", "Hacker, mentor, judge, crew, guest.", 1080, 1350],
  ["spreadjam-c1", "Spreadjam", "Square characters, loud pink.", 960, 1200],
  ["spreadjam-c4", "Spreadjam, in the world", "The characters on their hill.", 960, 1200],
  ["spreadjam-c5", "Spreadjam, the type", "Geist, and how it is set.", 960, 1200],
  ["bd-capy-poster-cover", "Capy hackathon", "Built from capy.ai's own CSS.", 1600, 900],
  ["bd-capy-poster-02", "Capy, the crew", "App tiles with an ink border.", 1080, 1350],
  ["capy-globe-stickers", "Capy stickers", "41 manga stickers.", 1440, 900],
];
const LOGOS: Row[] = [
  ["hypjam", "Hypjam", "A brick with an H cut out of it.", 1200, 1200],
  ["hypjam-tiles", "Hypjam, stacked", "The brick, doing what bricks do.", 1200, 1200],
  ["bevel", "Bevel", "A cube, for a 3D team.", 1200, 1200],
  ["bevel-stack", "Bevel, stacked", "The same cube, all the way up.", 1200, 1200],
  ["ignaru", "Ignaru", "One stroke.", 1200, 1200],
  ["ignaru-run", "Ignaru, in motion", "The stroke, taken nine ways.", 1200, 1200],
  ["ignura", "Ignura", "The same stroke, for the studio.", 1200, 1200],
  ["pigeon", "jawadOS", "The pigeon.", 1200, 1200],
  ["pigeon-row", "jawadOS, in flight", "35 pigeons and an individual.", 1200, 1200],
];

export const FILES: File[] = [
  ...ADS.map((a): File => ({
    id: a.id, folder: "ads", name: named(brand(a.campaign), "ads"), line: sentence(a.alt.split(". ").slice(0, -1).join(". ") || a.alt.replace(/\.$/, "")), alt: sentence(a.alt), src: a.src, sm: a.sm, w: a.w, h: a.h,
    by: a.spec ? `Spec ad. ${brand(a.campaign)} didn't ask for it.` : "Brand work.",
  })),
  ...[...SITES, ...CONCEPTS].map(piece("sites", (d) => (d.spec ? "Concept. Nobody asked for it." : "Designed and built by me."))),
  ...IGNARU.map(piece("ignaru", () => "From Ignaru, the design tool I built.")),
  ...COSMOS.map(piece("3d", (d) => (d.group === "cosmos models" ? "From Cosmos Models, my early 3D work." : `3D art for ${brand(d.group)}, on Roblox.`))),
  ...BEVEL.map(piece("3d", () => "Made by Bevel, the 3D team I founded.")),
  ...hang("hypjam", "hypjam", () => "From Hypjam, my startup.", HYPJAM),
  ...hang("posters", "2026-11", () => "Made without being asked.", POSTERS),
  ...hang("branding", "2026-11", () => "A study. Nobody asked for it.", BRANDING),
  ...hang("logos", "logos", () => "One of mine.", LOGOS),
];
export const fileById = (id?: string) => FILES.find((f) => f.id === id);
export const FOLDERS: { id: Folder; name: string }[] = [
  { id: "hypjam", name: "Hypjam" }, { id: "branding", name: "Branding" }, { id: "posters", name: "Posters" }, { id: "logos", name: "Logos" }, { id: "ads", name: "Ads" }, { id: "sites", name: "Websites" }, { id: "3d", name: "3D" }, { id: "ignaru", name: "Ignaru" },
];

/** The sites in Compass. `tall` is the whole page, so it can be scrolled like the real one. */
export type Site = { id: string; name: string; url?: string; line: string; shot: string; tall?: string };
export const SITE_LIST: Site[] = [
  { id: "menufit", name: "MenuFit", url: "https://menufit.com", line: "I designed the screens. 1.5 million people eat out with it.", shot: "/work/d/site-menufit.webp" },
  { id: "bevel", name: "Bevel", url: "https://bevel.team", line: "The site for my 3D team.", shot: "/sites/bevel.webp" },
  { id: "mercy", name: "Mercy", line: "Perps trading that pays back liquidated margin.", shot: "/sites/mercy.webp", tall: "/sites/mercy-tall.webp" },
  { id: "tavola", name: "Tavola", line: "A template for a neighbourhood trattoria.", shot: "/sites/tavola.webp", tall: "/sites/tavola-tall.webp" },
  { id: "lune", name: "Lune", line: "A template for a jewellery shop.", shot: "/sites/lune.webp", tall: "/sites/lune-tall.webp" },
  { id: "parade", name: "Parade", line: "A template for a film studio.", shot: "/sites/parade.webp", tall: "/sites/parade-tall.webp" },
  { id: "hyperspell", name: "Hyperspell", line: "A redesign nobody asked for.", shot: "/sites/hyperspell.webp", tall: "/sites/hyperspell-tall.webp" },
  { id: "fxpheno", name: "Pheno", line: "A portfolio for a video editor.", shot: "/sites/fxpheno.webp", tall: "/sites/fxpheno-tall.webp" },
  { id: "rocquire", name: "Rocquire", line: "A concept: a marketplace for whole Roblox games.", shot: "/sites/rocquire.webp", tall: "/sites/rocquire-tall.webp" },
];

/** The blanks in the ask, filled in until you write your own. Made up. */
export const EXAMPLES = [["a better umbrella", "the wind"], ["a robot chef", "its attitude"], ["a bank for teenagers", "their parents"], ["a tiny space company", "the space part"], ["an app for pigeons", "the thumbs"]] as const;
export const TEA = [
  { at: "0:00", line: "You tell me what you're building." },
  { at: "3:00", line: "I ask annoying questions." },
  { at: "8:00", line: "I tell you what I'd do first." },
  { at: "15:00", line: "Tea's gone. You know if I'm useful." },
];

export const JOBS = [
  { co: "Hypjam", role: "Founder", when: "Now", href: "https://hypjam.com", ink: "video", line: "I design it and I build it. It gets brands into people's feeds." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", ink: "menufit", line: "The app for eating out healthy. I designed the screens, light and dark, on iOS and Android. 1.5 million people use it." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", ink: "okara", line: "The AI CMO. Its launch got 14 million views." },
  { co: "Bevel", role: "Founder", when: "Earlier", href: "https://bevel.team", ink: "bevel", line: "A 3D art team for games. We made pieces for Blade Ball and Fish It." },
];

export type Tool = { id: string; name: string; group: string; line: string; href: string; app?: "claude" | "figma" | "blender" };
export const TOOLS: Tool[] = [
  { id: "claude", name: "Claude Code", group: "Agents", line: "Most of what I build gets built with it.", href: "https://claude.com/claude-code", app: "claude" },
  { id: "ignaru", name: "Ignaru", group: "Agents", line: "A design canvas for coding agents. I built it.", href: "https://ignaru.com" },
  { id: "capy", name: "Capy", group: "Agents", line: "A swarm of agents. Hand it the tickets.", href: "https://capy.ai" },
  { id: "openai", name: "Codex", group: "Agents", line: "The other pair of hands.", href: "https://openai.com/codex" },
  { id: "cursor", name: "Cursor", group: "Agents", line: "Agentic coding, with the files open.", href: "https://cursor.com" },
  { id: "blender", name: "Blender", group: "3D", line: "Swords, monsters, and this whole wallpaper.", href: "https://blender.org", app: "blender" },
  { id: "adobe", name: "Substance", group: "3D", line: "Rust, leather and dirt.", href: "https://www.adobe.com/products/substance3d.html" },
  { id: "nextdotjs", name: "Next.js", group: "Build", line: "What this site runs on.", href: "https://nextjs.org" },
  { id: "react", name: "React", group: "Build", line: "Every window you've opened here.", href: "https://react.dev" },
  { id: "supabase", name: "Supabase", group: "Build", line: "Where the data sleeps.", href: "https://supabase.com" },
  { id: "vercel", name: "Vercel", group: "Build", line: "How it gets to you.", href: "https://vercel.com" },
  { id: "framer", name: "Framer", group: "Build", line: "Sites that need to move.", href: "https://framer.com" },
  { id: "figma", name: "Figma", group: "Retired", line: "I don't use this any more. I'm agent native.", href: "https://figma.com", app: "figma" },
];
