// The words and pictures on the home page and /ambitious. Facts only from
// ~/Documents/career/PROOF.md and the captain's site decisions: no client, number or quote that is not there.

import { adById } from "./ads";

export const HYPJAM = { name: "hypjam", href: "https://hypjam.com", line: "Organic growth for ambitious companies." };

export type Tile = { key: string; href: string; src: string; w: number; h: number; alt: string };

export const TIMELINE = [
  { co: "hypjam", role: "Founder", when: "Now", href: HYPJAM.href, logo: "/jj/logos/hypjam.png", line: "Creator campaigns, run by agents." },
  { co: "MenuFit", role: "Product designer", when: "2026", href: "https://menufit.com", logo: "/jj/logos/menufit.webp", line: "Eat out healthy. 1.5M users, 7-figure MRR." },
  { co: "Okara", role: "Product development intern", when: "2026", href: "https://okara.ai", logo: "/jj/logos/okara.svg", line: "The AI CMO. 14M views at its launch." },
];

export const AMBITIOUS = {
  title: "Are you ambitious?",
  body: [
    "I build things in London. Right now that's hypjam: creators post about your company on TikTok, Reels and Shorts, and you pay only for the views that are real.",
    "I got my internship at Okara by using their product for a week, then building and shipping a teardown of it in a day.",
    "That's who I want to talk to. You're building something, you're impatient about it, and you don't wait for permission. Tell me what you're working on and where it's stuck. I'll tell you what I'd do. Fifteen minutes, and you'll know if I'm useful.",
  ],
};

/** Before hypjam. Numbers only from the public pages: the App Store listing for MenuFit, okara.ai/about for Okara. */
export const MENUFIT = {
  href: "https://menufit.com",
  logo: "/jj/logos/menufit.webp",
  role: "Product designer",
  line: "New screens for the app people use to eat out healthy.",
  stats: [["1.5m+", "users"], ["22.3m+", "locations"], ["4.8", "from 54,556 App Store ratings"]],
  screens: [
    { src: "/menufit/the-hack-light.webp", alt: "a new MenuFit screen: the hack for a dish, with its protein and calories" },
    { src: "/menufit/today-light.webp", alt: "a new MenuFit screen: today, with protein left and hacks for lunch" },
    { src: "/menufit/nearby-light.webp", alt: "a new MenuFit screen: nearby restaurants with healthy picks" },
  ],
};

export const OKARA = {
  href: "https://okara.ai",
  logo: "/jj/logos/okara.svg",
  role: "Product development intern",
  line: "I used Okara for a week, then built and shipped a teardown of it in a day. That got me the internship.",
  stats: [["150k", "websites"], ["14m", "launch views"], ["10+", "agents"]],
  shot: { src: "/okara/morning.webp", w: 1200, h: 749, alt: "Okara's morning brief: eight people saw your newest page and none of them clicked" },
};

/** The ring on the home page: his best work, one real picture and one line each. hypjam screens are stills of hypjam.com and its demo
 *  (13 Dec, 1440x900 at 2x), the launch stills come from the X post kit, Ignaru from his own site, the ads from his curation (spec work). */
export type RingCard = {
  id: string; name: string; line: string; tag: string; href: string; alt: string; plate: string;
  kind: "shot" | "film" | "ads";
  src?: string; poster?: string; pos?: string; ads?: string[];
};

const ICE = "#e3e6eb";
const pair = (id: string, a: string, b: string, name: string, line: string, plate: string): RingCard => {
  const x = adById(a)!, y = adById(b)!;
  return { id, kind: "ads", name, line, tag: "Ads", href: "/w/" + a, plate, ads: [x.src, y.src], alt: `${x.alt} ${y.alt}` };
};

export const RING: RingCard[] = [
  { id: "film", kind: "film", name: "Launch film", line: "Built from the app's own bricks, posted on X.", tag: "hypjam", href: HYPJAM.href, plate: "#4f8df5",
    src: "/hypjam/film/flight.mp4", poster: "/hypjam/film/flight-poster.jpg", alt: "the hypjam launch film: a brick rocket lifts off, your next ad starts as a post" },
  { id: "home", kind: "shot", name: "Brand Home", line: "Verified views, budgets and the posts waiting for you.", tag: "hypjam", href: "https://hypjam.com/demo/app", plate: ICE,
    src: "/ring/hj-app-home.webp", alt: "hypjam's brand home: 1,214,880 verified views this week, a chart, and three posts waiting in the review room" },
  pair("ads-a", "cisco", "spacex", "Cisco and SpaceX", "Spec campaigns, one picture and one line each.", "#ffc93c"),
  { id: "review", kind: "shot", name: "Review room", line: "Every check runs before a brand approves a post.", tag: "hypjam", href: "https://hypjam.com/demo/app", plate: ICE,
    src: "/ring/hj-review-room.webp", alt: "hypjam's review room: a creator's post with its checks, 5 of 8 passed, and an approve post brick" },
  { id: "ignaru", kind: "shot", name: "Ignaru", line: "My agentic design app: design and code on one canvas.", tag: "Ignaru", href: "https://ignaru.com", plate: "#ff6b6b",
    src: "/ignaru/studio-canvas.webp", pos: "left top", alt: "the ignaru canvas: a page frame reading every draft, kept, with a mood board beside it" },
  { id: "launch", kind: "shot", name: "Launch post", line: "A still from the film, cut for X.", tag: "hypjam", href: HYPJAM.href, plate: ICE,
    src: "/ring/launch-06.webp", alt: "a hypjam launch still on blue: creators get paid per verified view, a creator's post earning $86" },
  { id: "creator", kind: "shot", name: "Creator Home", line: "What a creator earned, and the one post on hold.", tag: "hypjam", href: "https://hypjam.com/demo/creator", plate: ICE,
    src: "/ring/hj-creator-home.webp", alt: "hypjam's creator home: hi gav, 384,044 verified views, $576 earned and one post held for a bot check" },
  pair("ads-b", "vercel-c", "lovable-a", "Vercel and Lovable", "Each mark found in a real place.", "#ff6b6b"),
  { id: "new", kind: "shot", name: "New campaign", line: "One line in, a whole brief out.", tag: "hypjam", href: "https://hypjam.com/demo/app", plate: ICE,
    src: "/ring/hj-campaign-modal.webp", alt: "hypjam's new campaign page: what are you launching, and the brief one line makes" },
  { id: "landing", kind: "shot", name: "hypjam landing", line: "The ring this page borrows.", tag: "hypjam", href: HYPJAM.href, plate: "#ffc93c",
    src: "/ring/hj-landing.webp", alt: "the hypjam landing: the all-in-one organic platform, over a curved ring of product panels" },
  pair("ads-c", "perplexity-a", "cursor-a", "Perplexity and Cursor", "A skylight and a night tower draw the marks.", "#4f8df5"),
  { id: "earnings", kind: "shot", name: "Earnings", line: "Every payout matched to its posts, to the cent.", tag: "hypjam", href: "https://hypjam.com/demo/creator", plate: ICE,
    src: "/ring/hj-creator-earnings.webp", alt: "hypjam's creator earnings: $576.08 pending, a curve to 18 Oct and what each post brought" },
  { id: "ignaru-site", kind: "shot", name: "ignaru.com", line: "The landing page for Ignaru.", tag: "Ignaru", href: "https://ignaru.com", plate: "#2a2c31",
    src: "/work/ignaru.webp", alt: "the ignaru home page: burn ai slop, give your agent taste" },
  pair("ads-d", "tesla", "midjourney-a", "Tesla and Midjourney", "A pier from above, a sail at sunset.", ICE),
];

/** What he builds, each with the Brick Studio render that shows it. */
export const BUILD = [
  { name: "Clipping apps", line: "Briefs, clipper payouts and view checks in one app.", src: "/hypjam/builds/clip-cutter.webp", alt: "a brick cutter slicing one long blue strip into short clips" },
  { name: "Creator platforms", line: "Creators post, brands approve, real views get paid.", src: "/hypjam/builds/coin-press.webp", alt: "a brick coin press turning blue studs into stacks of green coins" },
  { name: "Landing pages", line: "The product explained in one screen, like this one.", src: "/hypjam/builds/ad-billboard.webp", alt: "a brick billboard of round blue tiles on two white columns" },
  { name: "Launch films", line: "Short films cut from the product itself.", src: "/hypjam/builds/approve-conveyor.webp", alt: "a brick conveyor carrying three video tiles past an approve post brick" },
];
