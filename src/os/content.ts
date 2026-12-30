// The words and files on the machine. Facts only, from the CV, the live site and the repo: no client, number or quote
// that is not there already.

import { ADS } from "@/content/ads";
import booking from "@/content/booking.json";
import { BEVEL, CONCEPTS, COSMOS, IGNARU, SITES, type DesignPiece } from "@/lib/design";

export const BOOK = booking.link;
export const EMAIL = "hijawadjalal@gmail.com";
export const PHONE = "+44 7354 879 633";
export const LINKS = {
  x: "https://x.com/jawadjalal",
  github: "https://github.com/jawadjalal",
  linkedin: "https://www.linkedin.com/in/jawad-jalal-designs",
  instagram: "https://www.instagram.com/j.awadjalal/",
  youtube: "https://www.youtube.com/@jawadmakes",
  tiktok: "https://www.tiktok.com/@jawadmakes",
} as const;

export type Folder = "hypjam" | "branding" | "posters" | "logos" | "ads" | "sites" | "games" | "3d" | "ignaru";
export type File = { id: string; folder: Folder; name: string; line: string; alt: string; src: string; sm: string; w: number; h: number; by: string; /** whose picture it is, when they have a mark in public/os/logos */ logo?: string };

const cap = (s: string) => s.replace(/(^|\s)\w/g, (c) => c.toUpperCase());
const BRANDS: Record<string, string> = { menufit: "MenuFit", spacex: "SpaceX", hyperspell: "Hyperspell", "fish it!": "Fish It!", nike: "Nike", whoop: "WHOOP", elevenlabs: "ElevenLabs" };
export const brand = (s: string) => BRANDS[s] ?? cap(s);
/** The lists behind this are in lower case. A sentence starts with a capital, and so does a name. */
const NAMES: [RegExp, string][] = [[/\broblox\b/g, "Roblox"], [/\bchatgpt\b/gi, "ChatGPT"], [/\bai\b/gi, "AI"], [/\b3d\b/g, "3D"], [/\bmidjourney\b/g, "Midjourney"], [/\bvarick agents\b/g, "Varick"], [/\bpalantir\b/gi, "Palantir"], [/\bsai\b/g, "Sai"], [/(\d)m\b/g, "$1M"], [/\blinear\b/gi, "Linear"], [/ he founded/g, " I founded"]];
export const sentence = (t: string) => NAMES.reduce((s, [a, b]) => s.replace(a, b), t.replace(/(^|[.?!:] )([a-z])/g, (_, a, b) => a + b.toUpperCase()));

/** Better words for a few of the sites than their one-line labels. */
const SAID: Record<string, string> = { "site-bevel": "the site for my 3D art team.", "site-splittingpoint": "the landing page for a Roblox games studio.", "site-treg": "a pitch: one key to every agent tool.", "site-ruled": "a launch page for one product.", "site-lune": "a template for a jewellery shop.", "site-tavola": "a template for a neighbourhood trattoria.", "site-varick": "a redesign nobody asked for.", "site-hyperspell": "a redesign nobody asked for." };
const seen: Record<string, number> = {};
const named = (s: string, folder: Folder) => { const k = `${folder} ${s}`; return (seen[k] = (seen[k] ?? 0) + 1) > 1 ? `${s} ${seen[k]}` : s; };
const piece = (folder: Folder, by: (d: DesignPiece) => string) => (d: DesignPiece): File => ({
  id: d.id, folder, name: named(folder === "3d" && d.group !== "blade ball" && d.group !== "fish it!" ? sentence(d.line) : folder === "ignaru" ? sentence(d.line) : brand(d.group), folder),
  line: folder === "3d" || folder === "ignaru" ? sentence(d.alt.replace(/^[^:]+ art: /, "")) : sentence(SAID[d.id] ?? d.line), alt: sentence(d.alt), src: d.src, sm: d.sm, w: d.w, h: d.h, by: by(d),
});

/** The mark that goes with a name: "Capy, one eighty" is Capy's. */
const MARKS: Record<string, string> = {
  hypjam: "hypjam", ignaru: "ignaru", bevel: "bevel", ignura: "ignura", menufit: "menufit", hyperspell: "hyperspell", "splitting point": "splittingpoint", capy: "capy", mastra: "mastra", posthog: "posthog",
  "fish audio": "fishaudio", cisco: "cisco", subaru: "subaru", asana: "asana", tesla: "tesla", twilio: "twilio", strava: "strava", spacex: "spacex", nike: "nike", linear: "linear", midjourney: "midjourney", vercel: "vercel",
  mistral: "mistral", lovable: "lovable", cursor: "cursor", elevenlabs: "elevenlabs", perplexity: "perplexity", palantir: "palantir",
};
const markOf = (f: File): File => ({ ...f, logo: f.folder === "hypjam" ? "hypjam" : f.folder === "ignaru" ? "ignaru" : MARKS[f.name.toLowerCase().replace(/ (hackathon|stickers)$/, "").replace(/ \d+$/, "").split(",")[0]] ?? (/Bevel/.test(f.by) ? "bevel" : undefined) });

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
  ["bd-capy-poster-cover", "Capy hackathon", "Built from capy.ai’s own CSS.", 1600, 900],
  ["bd-capy-poster-02", "Capy, the crew", "App tiles with an ink border.", 1080, 1350],
  ["capy-globe-stickers", "Capy stickers", "41 manga stickers.", 1440, 900],
];
const LOGOS: Row[] = [
  ["hypjam-star", "Hypjam", "A star, split down the middle by an H.", 1200, 1200],
  ["hypjam", "Hypjam, before", "A brick with an H cut out of it.", 1200, 1200],
  ["hypjam-tiles", "Hypjam, stacked", "The brick, doing what bricks do.", 1200, 1200],
  ["bevel", "Bevel", "A cube, for a 3D team.", 1200, 1200],
  ["bevel-stack", "Bevel, stacked", "The same cube, all the way up.", 1200, 1200],
  ["ignaru", "Ignaru", "One stroke.", 1200, 1200],
  ["ignaru-run", "Ignaru, in motion", "The stroke, taken nine ways.", 1200, 1200],
  ["ignura", "Ignura", "The same stroke, for the studio.", 1200, 1200],
  ["pigeon", "jawadOS", "The pigeon.", 1200, 1200],
  ["pigeon-row", "jawadOS, in flight", "35 pigeons and an individual.", 1200, 1200],
];

/** "no fluff. outpace studios ad, a track." is what an ad says, then what it is of. The first of a company's ads is called by
 *  its name, and the rest by what they say. */
const adWords = (co: string, alt: string) => {
  const says = alt.split(". ").slice(0, -1).join(". "), line = !says || / concept$/.test(says) ? alt.replace(/^[^.]* concept\. /, "").replace(/^[a-z ]+ ad: /i, "") : says, name = named(brand(co), "ads");
  const short = `${brand(co)}, ${line.replace(/\.$/, "")}`;
  return { name: / \d+$/.test(name) && short.length < 36 && !/[.?!] /.test(line) ? short : name, line: sentence(line) };
};

/** Replies on X, word for word, each with its post: [handle, name, post id, words]. Only real ones, never tidied. */
export const KIND: [handle: string, name: string, post: string, words: string][] = [
  ["thomasboomcom", "Thomas Boom", "2136146830530335227", "Wow, this is a crazy website. I don’t care what anybody else says, but this has to be the best portfolio website I’ve seen in my life."],
  ["Ziadtlv", "Ziad", "2136109801067475333", "This is the best personal website i’ve ever seen in my life."],
  ["peter_ishere", "Peter Zhou", "2124024783079899165", "Woah, that is actually amazing."],
  ["Oliver_Clingain", "Oliver", "2124098224915177763", "Love this man, free ads for real brands is a smart way in"],
  ["SuperMiche017", "NotSuperMiche17", "2134747889121317055", "Ui lowk clean I might steal that"],
  ["lordspline", "nalin", "2132604211909341340", "fuh dude its amazing"],
  ["anujbhargava50", "Anuj bhargava", "2135809544861454356", "Love the website 🙌🏻🙌🏻🙌🏻"],
  ["keerin_in", "Jay Orji", "2131723128040567263", "The logo style is really beautiful"],
  ["devteamdrew", "DreW", "2125384276405354923", "Keep it up bro, these are fire"],
  ["zee_rbx", "Zee", "2133899488192512182", "Oh wow that looks cool bro"],
  ["dark_coderz", "Dark Coder", "2135464429089378366", "Amazing work"],
];

/** The newest and best ads, from the ads repo: [file, name, line]. They lead the folder, and About shows the first six. */
const FRESH: [id: string, name: string, line: string][] = [
  ["instabox-1", "InstaBox", "Instant Linux. Just add agent."],
  ["jam-2", "Jam", "Say my name."],
  ["launchpoint-3", "Launchpoint", "Houston, we have a product."],
  ["capy-3", "Capy", "Bug hunt."],
  ["gravity-2", "Gravity", "Every question has its own gravity."],
  ["content-rewards-1", "Content Rewards", "Gold stars don’t pay rent. Views do."],
  ["instabox-2", "InstaBox, dinner", "Instant Android."],
  ["jam-1", "Jam, toast", "Be the toast of ChatGPT."],
  ["launchpoint-1", "Launchpoint, the shoe", "One small step."],
  ["capy-1", "Capy, pull request", "Agent swarms for your engineering team."],
  ["whop-2", "Whop", "Day ninety."],
  ["instabox-3", "InstaBox, dessert", "Instant Windows."],
  ["jam-3", "Jam, the stack", "Stick to every answer."],
  ["launchpoint-2", "Launchpoint, the gloss", "3, 2, 1, gloss."],
  ["capy-2", "Capy, migration day", "Agent swarms for your engineering team."],
  ["content-rewards-2", "Content Rewards, played", "Here’s a sticker. And actual money."],
  ["content-rewards-3", "Content Rewards, ka-ching", "Post the clip. Get paid per view."],
  ["gravity-1", "Gravity, the well", "The best ad answers the next question."],
  ["gravity-3", "Gravity, the world", "The whole world is asking."],
  ["whop-1", "Whop, day one", "Sell something online."],
  ["whop-3", "Whop, day off", "You run the place."],
];
export const BEST = FRESH.slice(0, 6).map(([id]) => id);

export const POWERLESS = "https://jawadjalal.com/powerless";
export const MAGNITUDE = "https://jawadjalal.com/magnitude";

const gameShot = (id: string, name: string, line: string, alt: string): File => ({
  id: `powerless-${id}`, name, folder: "games", line, alt, by: "Powerless",
  src: `/work/powerless/${id}.webp`, sm: `/work/powerless/${id}-sm.webp`, w: 1600, h: 900,
});

export const FILES: File[] = [
  gameShot("keeper", "Powerless", "The Keeper has both hands on the Observatory.", "A knight in a red cape faces the Keeper, a horned giant gripping the arena."),
  gameShot("blade", "The Sunblade", "The first sword you forge is twice your size.", "A golden knight holds up a rune-covered sword in a mountaintop temple."),
  gameShot("valley", "The Dent", "This is where you land after the fight.", "A little figure in a red scarf runs along a grassy ridge above the river."),
  gameShot("beetle", "A smaller fight", "Your next opponent is a beetle.", "A blue beetle squares up to the player in the grass by a waterfall."),
  gameShot("copper", "Copper", "Crack a seam of copper in the mine.", "An airborne miner swings a pickaxe over a bright orange seam of copper."),
  gameShot("book", "The book", "I hung the menus on little banners.", "The player stands between cloth banners for gear, skills, the map and friends."),
  ...FRESH.map(([id, name, line]): File => ({ id, folder: "ads", name, line, alt: `${name} ad. ${line}`, src: `/work/ads-dec/${id}.webp`, sm: `/work/ads-dec/${id}-sm.webp`, w: 1080, h: 1350, by: `Spec ad. ${name.split(",")[0]} didn’t ask for it.` })),
  ...ADS.map((a): File => ({
    id: a.id, folder: "ads", ...adWords(a.campaign, a.alt), alt: sentence(a.alt), src: a.src, sm: a.sm, w: a.w, h: a.h,
    by: a.spec ? `Spec ad. ${brand(a.campaign)} didn’t ask for it.` : "Brand work.",
  })),
  ...[...SITES, ...CONCEPTS].map(piece("sites", (d) => (d.spec ? "Concept. Nobody asked for it." : "Designed and built by me."))),
  ...IGNARU.map(piece("ignaru", () => "From Ignaru, the design tool I built.")),
  ...COSMOS.map(piece("3d", (d) => (d.group === "cosmos models" ? "From Cosmos Models, my early 3D work." : `3D art for ${brand(d.group)}, on Roblox.`))),
  ...BEVEL.map(piece("3d", () => "Made by Bevel, the 3D team I founded.")),
  ...hang("hypjam", "hypjam", () => "From Hypjam, my startup.", HYPJAM),
  ...hang("posters", "2026-11", () => "Made without being asked.", POSTERS),
  ...hang("branding", "2026-11", () => "A study. Nobody asked for it.", BRANDING),
  ...hang("logos", "logos", () => "One of mine.", LOGOS),
].map(markOf);
export const fileById = (id?: string) => FILES.find((f) => f.id === id);
export const FOLDERS: { id: Folder; name: string }[] = [
  { id: "hypjam", name: "Hypjam" }, { id: "branding", name: "Branding" }, { id: "posters", name: "Posters" }, { id: "logos", name: "Logos" }, { id: "ads", name: "Ads" }, { id: "sites", name: "Websites" }, { id: "games", name: "Games" }, { id: "3d", name: "3D" }, { id: "ignaru", name: "Ignaru" },
];

/** The sites in Compass. `tall` is the whole page, so it can be scrolled like the real one. */
export type Site = { id: string; name: string; url?: string; line: string; shot: string; tall?: string; logo?: string };
const site = (id: string, name: string, line: string, more: Partial<Site> = {}): Site => ({ id, name, line, shot: `/sites/${id}.webp`, tall: `/sites/${id}-tall.webp`, ...more });
export const SITE_GROUPS: { name: string; sites: Site[] }[] = [
  { name: "Live", sites: [
    site("menufit", "MenuFit", "I designed the screens. 1.5 million people eat out with it.", { url: "https://menufit.com", logo: "menufit", shot: "/work/d/site-menufit.webp", tall: undefined }),
    site("ignaru", "Ignaru", "The design tool I built, and its site.", { url: "https://ignaru.com", logo: "ignaru", shot: "/work/d/ignaru-wall.webp" }),
    site("coresrent", "CoresRent", "Own real GPUs, and rent them out by the hour.", { url: "https://coresrent.vercel.app", logo: "coresrent" }),
    site("bevel", "Bevel", "The site for my 3D team.", { url: "https://bevel.team", logo: "bevel", tall: undefined }),
    site("splittingpoint", "Splitting Point", "The landing page for a Roblox games studio.", { url: "https://splittingpoint.com", logo: "splittingpoint", shot: "/work/splittingpoint.webp", tall: undefined }),
    site("ignura", "Ignura", "My ad and brand studio.", { url: "https://ignura.com", logo: "ignura" }),
  ] },
  { name: "Concepts and templates", sites: [
    site("tavola", "Tavola", "A template for a neighbourhood trattoria."),
    site("lune", "Lune", "A template for a jewellery shop."),
    site("parade", "Parade", "A template for a film studio."),
    site("mercy", "Mercy", "Perps trading that pays back liquidated margin."),
    site("hyperspell", "Hyperspell", "A redesign nobody asked for.", { logo: "hyperspell" }),
    site("rocquire", "Rocquire", "A marketplace for whole Roblox games."),
    site("fxpheno", "Pheno", "A portfolio for a video editor."),
    site("ruled", "Ruled", "A launch page for one product."),
    site("varick", "Varick", "Another redesign nobody asked for."),
  ] },
];
export const SITE_LIST: Site[] = SITE_GROUPS.flatMap((g) => g.sites);

/** The blanks in the ask, filled in until you write your own. Made up. */
/** Why somebody is getting in touch. The calendar and the mail window offer the same four. Each blank is the words
 *  before it and the grey hint inside it; the empty hints are the ones that change (EXAMPLES). */
export const REASONS = [
  { id: "chat", name: "Just chat", blanks: [["I’d like to chat about", "anything at all"]], ask: "Say hello. What are you up to?" },
  { id: "hire", name: "Hire me", blanks: [["I need", "a landing page"], ["and I’d like it by", "next Friday"]], ask: "What do you need made, and by when?" },
  { id: "chance", name: "Opportunity", blanks: [["I’m from", "a space company"], ["and it’s about", "a new role"]], ask: "What’s the opportunity?" },
  { id: "stuck", name: "I’m stuck", blanks: [["I’m building", ""], ["and I’m stuck on", ""]], ask: "What are you building, and where is it stuck?" },
  { id: "other", name: "Other", blanks: [["It’s about", "something else entirely"]], ask: "Anything. What’s on your mind?" },
] as const;
export type Reason = (typeof REASONS)[number]["id"];

export const EXAMPLES = [["a better umbrella", "the wind"], ["a robot chef", "its attitude"], ["a bank for teens", "their parents"], ["a space company", "the space part"], ["an app for pigeons", "the thumbs"]] as const;
export const TEA = [
  { at: "0:00", line: "You tell me what you’re building." },
  { at: "3:00", line: "I ask annoying questions." },
  { at: "8:00", line: "I tell you what I’d do first." },
  { at: "15:00", line: "Tea’s gone. You know if I’m useful." },
];

/** Where I've worked. `pic` is one of FILES, or a picture of their site when nothing of mine is there. */
export const JOBS = [
  { co: "Hypjam", role: "Founder", when: "Now", href: "https://hypjam.com", logo: "hypjam", pic: "film-it", line: "I design it and I build it. It gets brands into people’s feeds." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", logo: "menufit", pic: "site-menufit", line: "The app for eating out healthy. I designed the screens, light and dark, on iOS and Android. 1.5 million people use it." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", logo: "okara", pic: "", line: "The AI CMO. Its launch got 14 million views." },
  { co: "Ignaru", role: "Founder", when: "2026", href: "https://ignaru.com", logo: "ignaru", pic: "ignaru-canvas", line: "A design canvas where the coding agent you already pay for does the work." },
  { co: "Bevel", role: "Founder", when: "Earlier", href: "https://bevel.team", logo: "bevel", pic: "bevel-cathedral", line: "A 3D art team for games. We made pieces for Blade Ball and Fish It." },
];
export const CLIENTS = [
  { co: "Splitting Point", what: "Landing page", logo: "splittingpoint", href: "https://splittingpoint.com" },
  { co: "Vizzbees", what: "Site build", logo: "vizzbees", href: "https://vizzbees.com" },
  { co: "CoresRent", what: "Site, in WebGL", logo: "coresrent", href: "https://coresrent.vercel.app" },
  { co: "Basket Ent", what: "Acquisitions and liveops", logo: "basketent", href: "https://basketent.com" },
];
export const SOCIAL = [["x", "X"], ["github", "GitHub"], ["linkedin", "LinkedIn"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["tiktok", "TikTok"]] as const;

/** `made` is up to three FILES that came out of the tool, under the words that say so. */
export type Tool = { id: string; name: string; group: string; line: string; href: string; logo?: string; app?: "claude" | "figma" | "blender"; made?: { say: string; ids: string[] } };
export const TOOLS: Tool[] = [
  { id: "claude", name: "Claude Code", group: "Agents", line: "Most of what I build gets built with it.", href: "https://claude.com/claude-code", app: "claude", made: { say: "Built with it", ids: ["brick-works", "film-it", "app-screens"] } },
  { id: "ignaru", name: "Ignaru", group: "Agents", line: "A design canvas for coding agents. I built it.", href: "https://ignaru.com", made: { say: "Inside it", ids: ["ignaru-canvas", "ignaru-wall", "ignaru-darkroom"] } },
  { id: "capy", name: "Capy", group: "Agents", line: "A swarm of agents. Hand it the tickets.", href: "https://capy.ai", made: { say: "Posters I made for it", ids: ["capyhack-homescreen-empty-slot", "capyhack-manga-by-dinner", "capyhack-blue-one-eighty"] } },
  { id: "openai", name: "Codex", group: "Agents", line: "The other pair of hands.", href: "https://openai.com/codex", logo: "codex" },
  { id: "cursor", name: "Cursor", group: "Agents", line: "Agentic coding, with the files open.", href: "https://cursor.com", made: { say: "Ads I made for it", ids: ["cursor-a", "cursor-review"] } },
  { id: "blender", name: "Blender", group: "3D", line: "Swords, monsters, and this whole wallpaper.", href: "https://blender.org", app: "blender", made: { say: "Some of my 3D", ids: ["cosmos-lantern", "cosmos-scythe", "cosmos-crossed-blades"] } },
  { id: "zbrush", name: "ZBrush", group: "3D", line: "Digital clay, for anything with a face.", href: "https://www.maxon.net/zbrush", made: { say: "Some of my 3D", ids: ["cosmos-tree-giant", "bevel-believer"] } },
  { id: "adobe", name: "Substance", group: "3D", line: "Rust, leather and dirt.", href: "https://www.adobe.com/products/substance3d.html", made: { say: "Some of my 3D", ids: ["cosmos-gold-dagger", "cosmos-fan", "cosmos-pink-blades"] } },
  { id: "nextdotjs", name: "Next.js", group: "Build", line: "What this site runs on.", href: "https://nextjs.org" },
  { id: "react", name: "React", group: "Build", line: "Every window you’ve opened here.", href: "https://react.dev" },
  { id: "typescript", name: "TypeScript", group: "Build", line: "It tells me off before you can.", href: "https://www.typescriptlang.org" },
  { id: "supabase", name: "Supabase", group: "Build", line: "Where the data sleeps.", href: "https://supabase.com" },
  { id: "vercel", name: "Vercel", group: "Build", line: "How it gets to you.", href: "https://vercel.com", made: { say: "Ads I made for it", ids: ["vercel-a", "vercel-b", "vercel-c"] } },
  { id: "framer", name: "Framer", group: "Build", line: "Sites that need to move.", href: "https://framer.com" },
  { id: "figma", name: "Figma", group: "Retired", line: "I don’t use this any more. I’m agent native.", href: "https://figma.com", app: "figma" },
];
