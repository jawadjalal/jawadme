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

export type Folder = "ads" | "sites" | "ignaru" | "3d";
export type File = { id: string; folder: Folder; name: string; line: string; alt: string; src: string; sm: string; w: number; h: number; by: string };

const cap = (s: string) => s.replace(/(^|\s)\w/g, (c) => c.toUpperCase());
const BRANDS: Record<string, string> = { menufit: "MenuFit", spacex: "SpaceX", hyperspell: "Hyperspell", "fish it!": "Fish It!", nike: "Nike", whoop: "WHOOP" };
export const brand = (s: string) => BRANDS[s] ?? cap(s);
export const sentence = (t: string) => t.replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase());

const seen: Record<string, number> = {};
const named = (s: string) => ((seen[s] = (seen[s] ?? 0) + 1) > 1 ? `${s} ${seen[s]}` : s);
const piece = (folder: Folder, by: (d: DesignPiece) => string) => (d: DesignPiece): File => ({
  id: d.id, folder, name: named(folder === "3d" && d.group !== "blade ball" && d.group !== "fish it!" ? sentence(d.line) : folder === "ignaru" ? sentence(d.line) : brand(d.group)),
  line: sentence(d.line), alt: sentence(d.alt), src: d.src, sm: d.sm, w: d.w, h: d.h, by: by(d),
});

export const FILES: File[] = [
  ...ADS.map((a): File => ({
    id: a.id, folder: "ads", name: named(brand(a.campaign)), line: sentence(a.alt.split(". ").slice(0, -1).join(". ") || a.alt.replace(/\.$/, "")), alt: sentence(a.alt), src: a.src, sm: a.sm, w: a.w, h: a.h,
    by: a.spec ? `Spec ad. ${brand(a.campaign)} didn't ask for it.` : "Brand work.",
  })),
  ...[...SITES, ...CONCEPTS].map(piece("sites", (d) => (d.spec ? "Concept. Nobody asked for it." : "Designed and built by me."))),
  ...IGNARU.map(piece("ignaru", () => "From Ignaru, the design tool I built.")),
  ...COSMOS.map(piece("3d", (d) => (d.group === "cosmos models" ? "From Cosmos Models, my early 3D work." : `3D art for ${brand(d.group)}, on Roblox.`))),
  ...BEVEL.map(piece("3d", () => "Made by Bevel, the 3D team I founded.")),
];
export const fileById = (id?: string) => FILES.find((f) => f.id === id);
export const FOLDERS: { id: Folder; name: string }[] = [
  { id: "ads", name: "Ads" }, { id: "sites", name: "Websites" }, { id: "3d", name: "3D" }, { id: "ignaru", name: "Ignaru" },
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
  { id: "figma", name: "Figma", group: "Design", line: "Screens, systems, and every ad that starts as a rectangle.", href: "https://figma.com", app: "figma" },
  { id: "framer", name: "Framer", group: "Design", line: "Sites that need to move.", href: "https://framer.com" },
  { id: "claude", name: "Claude Code", group: "AI", line: "Most of what I build gets built with it.", href: "https://claude.com/claude-code", app: "claude" },
  { id: "cursor", name: "Cursor", group: "AI", line: "Agentic coding, with the files open.", href: "https://cursor.com" },
  { id: "openai", name: "Codex", group: "AI", line: "The other pair of hands.", href: "https://openai.com/codex" },
  { id: "openrouter", name: "OpenRouter", group: "AI", line: "One key for every model.", href: "https://openrouter.ai" },
  { id: "blender", name: "Blender", group: "3D", line: "Swords, monsters, and this whole wallpaper.", href: "https://blender.org", app: "blender" },
  { id: "adobe", name: "Substance", group: "3D", line: "Rust, leather and dirt.", href: "https://www.adobe.com/products/substance3d.html" },
  { id: "nextdotjs", name: "Next.js", group: "Build", line: "What this site runs on.", href: "https://nextjs.org" },
  { id: "react", name: "React", group: "Build", line: "Every window you've opened here.", href: "https://react.dev" },
  { id: "typescript", name: "TypeScript", group: "Build", line: "It complains so you don't have to.", href: "https://typescriptlang.org" },
  { id: "tailwindcss", name: "Tailwind", group: "Build", line: "Fast styling, most days.", href: "https://tailwindcss.com" },
  { id: "supabase", name: "Supabase", group: "Build", line: "Where the data sleeps.", href: "https://supabase.com" },
  { id: "vercel", name: "Vercel", group: "Build", line: "How it gets to you.", href: "https://vercel.com" },
];
