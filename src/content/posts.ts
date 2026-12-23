// The blog, as data: each post is a list of blocks, so the window on the desktop, the feed, /llms-full.txt and the data
// for search engines are all made from the same words. A link inside a line is written [like this](/work).

export type Block =
  | string
  | { h: string }
  | { list: string[] }
  /** something to press or drag, from src/os/apps/Plays.tsx; `say` is what it shows, for anyone who can't see it */
  | { play: "pen" | "dock" | "sun" | "race"; say: string }
  /** a few of FILES, in a row */
  | { pics: string[]; say: string };

export type Post = { slug: string; title: string; /** 160 characters at most, or a search result cuts it */ line: string; /** YYYY-MM-DD */ date: string; /** what the cover shows */ cover: string; body: Block[]; faq?: { q: string; a: string }[] };

export const POSTS: Post[] = [
  {
    slug: "i-redrew-macos-in-ink",
    title: "I redrew macOS in ink",
    line: "This website is a Mac. How London was modelled in Blender, drawn by a script, and made to load in under a second on slow wifi.",
    date: "2026-12-23",
    cover: "A pen halfway through drawing London from Primrose Hill",
    body: [
      "This website is a Mac. The windows move, the dock swells, and the sun behind it all is wherever the sun is over London. Every bit of it is ink.",
      { h: "The view is a 3D model" },
      "London was modelled in Blender, the way it looks from Primrose Hill. Then a script goes over the model like a person with a pen: outlines first, then hatching, closer together where the light doesn’t reach.",
      "It also writes down when it made each stroke. That fits in one small grey picture, and playing it back is the loading screen.",
      { play: "pen", say: "A slider that draws London, stroke by stroke, in the order the pen drew it." },
      { h: "The dock is one curve" },
      "Every icon grows by how far it is from your pointer. The curve is a cosine, squared, so nothing jumps when you arrive or leave.",
      { play: "dock", say: "A small dock with the curve drawn above it. The icons under the pointer grow to meet the curve." },
      "The awkward part is keeping the row in the middle of the screen while it swells. I shipped it off centre and had to go back.",
      { h: "The sun is on time" },
      "It comes up and goes down when London’s does, and the whole place turns to night with it. Or you can take hold of it.",
      { play: "sun", say: "A slider for the hour in London. The sun crosses the sky, sets, and the drawing turns to night." },
      { h: "It used to be slow" },
      "On slow wifi, the first window took 7.4 seconds to show up. Now it takes 0.96. The server draws the first screen, and every program waits until the page has settled.",
      { play: "race", say: "Two lines drawn at the real speed: 7.4 seconds before, 0.96 seconds now." },
      "The picture can still get to you before the code does. If you press something in that gap, it hops, and opens the moment it can.",
      { h: "Who did what" },
      "[Claude Code](/uses) wrote the scripts and the site. I said what it should be, and then I said no a lot.",
      "It looks like a Mac because I like Macs. Apple had nothing to do with it.",
    ],
  },
  {
    slug: "how-i-got-into-okara",
    title: "How I got into Okara",
    line: "One week on the free plan, then a teardown built and shipped in a day. That was the application.",
    date: "2026-12-23",
    cover: "Seven days crossed off, and one ticked",
    body: [
      "[Okara](https://okara.ai) is an AI CMO. I joined as a product development intern, and I got in without being asked.",
      { h: "First, a week of using it" },
      "I went on the free plan and used it for a week, like any other customer. You find out what a product is like by needing something from it.",
      { h: "Then, a day of making" },
      "I pulled it apart, rebuilt it my way, and shipped the teardown in a day.",
      "That was the application.",
      { h: "If you want in somewhere" },
      { list: ["Use the thing first. A week is enough.", "Make something they can open, not something they have to read.", "Ship it before anyone asks."] },
      "I still make things for companies who never asked. They’re [all on the wall](/work).",
    ],
  },
  {
    slug: "i-dont-use-figma",
    title: "I don’t use Figma any more",
    line: "Jawad Jalal designs with agents now. What replaced Figma, and why there is still a canvas.",
    date: "2026-12-23",
    cover: "A gravestone with the Figma logo on it, and a pigeon on top",
    body: [
      "There’s a Figma in my dock. It’s a drawing of one. I don’t use the real thing any more, because I’m agent native.",
      { h: "What I do instead" },
      "I say what I want, an agent builds it, and I look at it in the browser. Then I say what’s wrong with it. That goes round until I run out of things to say.",
      "Nothing gets drawn twice. The thing I’m judging is the thing that ships.",
      { h: "What I use" },
      { list: ["[Claude Code](https://claude.com/claude-code). Most of what I build gets built with it, including the page you’re on.", "[Ignaru](https://ignaru.com). A design canvas for coding agents. I built it.", "[Capy](https://capy.ai). A swarm of agents. Hand it the tickets."] },
      { h: "The canvas can stay" },
      "Seeing twelve ideas side by side is still the quickest way to spot the good one. I didn’t want to lose that, so in Ignaru the canvas stays and the agent you already pay for does the work on it.",
      { pics: ["ignaru-canvas", "ignaru-wall", "ignaru-darkroom"], say: "Inside Ignaru" },
    ],
  },
  {
    slug: "why-i-started-ignura",
    title: "Why I started Ignura",
    line: "I kept watching great apps launch to silence, so I started Ignura, a launch studio for apps.",
    date: "2026-10-11",
    cover: "A rocket taking off, watched by one pigeon",
    body: [
      "I kept watching great apps launch to silence. The product was good, the founder had poured months into it, and on launch day almost nobody noticed.",
      { h: "Great apps, quiet launches" },
      "I design products and build my own, and around them I kept seeing the same thing. The app was rarely the problem. The launch was. All the craft went into the build, and the moment people actually met it got whatever time was left: a post, a few screenshots, and a hope.",
      "That always felt backwards to me. Launch day is the first impression. It deserves the same care as the onboarding.",
      { h: "Designers who also ship" },
      "Most launch help splits in two. Designers make something beautiful and hand it over. Marketers push it out but never touch the craft. Things get lost in between.",
      "I wanted one team that does both, so [Ignura](https://ignura.com) is a launch studio where the people who design your launch film, screenshots and landing page are the same people who run launch day.",
      { h: "What it does" },
      "Design, launch films, App Store screenshots, landing pages, UGC and launch day itself, for consumer apps first. Past work includes Ignaru, Okara and Bevel, plus UGC for Hypjam.",
      "If your app is close, [book a call](/contact).",
    ],
    faq: [
      { q: "What is Ignura?", a: "Ignura is a launch studio for apps. It handles design, launch films, App Store screenshots, landing pages, UGC and launch day." },
      { q: "Who is Ignura for?", a: "Consumer apps first, and launches for prosumer and B2B products too." },
    ],
  },
];

export const postBySlug = (slug?: string) => POSTS.find((p) => p.slug === slug);
export const coverOf = (p: Post) => `/os/blog/${p.slug}.webp`;
/** "23 December 2026". Fixed to UTC so the server and the reader agree on the day. */
export const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** A post as Markdown, with its addresses whole, for the feed and for language models. */
export const asText = (p: Post, abs: (path: string) => string) => {
  const whole = (s: string) => s.replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${abs(path)})`);
  return [
    ...p.body.map((b) => (typeof b === "string" ? whole(b) : "h" in b ? `### ${b.h}` : "list" in b ? b.list.map((l) => `- ${whole(l)}`).join("\n") : `(${b.say}${"play" in b ? "" : "."})`)),
    ...(p.faq ?? []).flatMap((f) => [`### ${f.q}`, f.a]),
  ].join("\n\n");
};
