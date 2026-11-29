// The work, as data. Every piece carries both halves: what was designed, and
// the result it moved. A piece with no sourced result shows the design alone:
// nothing here gets a number that isn't in ~/Documents/career/PROOF.md or the
// post's own record.

export type Media =
  | {
      kind: "live";
      src: string;
      poster: string;
      title: string;
      /** Rico's zoomed crop: the page renders at 1/scale and is scaled up. */
      scale?: number;
      /** Virtual px cut from the top, to show the component without its page's title. */
      crop?: number;
    }
  | { kind: "film"; src: string; poster: string; zoom?: number; focus?: string }
  | { kind: "image"; src: string; w: number; h: number; alt: string };

export type Piece = {
  id: string;
  title: string;
  /** What it is, in one sentence. */
  design: string;
  /** The result at display size: the number a visitor leaves with. */
  big?: string;
  /** The rest of the result, said plainly. */
  result?: string;
  /** Where the result came from, or the line that backs it. */
  source?: string;
  href: string;
  media: Media[];
  /**
   * full: the piece at the page's full width, one per screen.
   * split: the result huge on one side, the piece on the other.
   * dark: full width on the page's one dark stage.
   * row: several pictures in a row at full width.
   * pair: two smaller pieces side by side, for the end of the page.
   */
  stage: "full" | "split" | "dark" | "row" | "pair";
  /** The thumbnail the ask's token shows. */
  thumb: string;
};

export const PIECES: Piece[] = [
  {
    id: "soft-trash",
    title: "soft trash",
    design: "a trash button with a membrane. drag a card in and it swallows it; undo spits it back out. open source.",
    href: "https://soft-trash.vercel.app",
    media: [{ kind: "live", src: "https://soft-trash.vercel.app", poster: "/v4/st-crop.webp", title: "soft trash, live", scale: 1.35, crop: 118 }],
    stage: "full",
    thumb: "/v4/soft-trash-thumb.webp",
  },
  {
    id: "composer",
    title: "composer",
    design: "an open-source composer for agent apps. installs from the shadcn registry, 15 kB core, zero axe violations.",
    big: "23.9k",
    result: "views on the launch post, and 258 likes.",
    source: "theo replied: “this is the type of post that should get you a job imo.”",
    href: "/composer",
    media: [{ kind: "live", src: "/composer/demo.html", poster: "/v4/composer-live.webp", title: "the composer, live", scale: 1 }],
    stage: "split",
    thumb: "/v4/thumb-composer.webp",
  },
  {
    id: "ambitious",
    title: "ambitious",
    design: "a gcse revision app i designed and built, and revise with. it marks your answer line by line against the real mark scheme.",
    href: "https://useambitious.com",
    media: [
      { kind: "image", src: "/v4/ambitious-marking.webp", w: 944, h: 595, alt: "ambitious marking an answer: 2/3 marks, each scheme line ticked or explained" },
      { kind: "image", src: "/v4/ambitious-phone.webp", w: 780, h: 844, alt: "ambitious on a phone: the marked answer and a multiple choice question with reasons" },
    ],
    stage: "row",
    thumb: "/v4/ambitious-marking.webp",
  },
  {
    id: "captain-shaders",
    title: "captain shaders",
    design: "a real photograph, one base and one finish. 24 recipes on a 3.8 kB webgl engine. open source.",
    href: "https://captain-shaders.vercel.app",
    media: [{ kind: "live", src: "https://captain-shaders.vercel.app", poster: "/v4/shaders.webp", title: "captain shaders, live" }],
    stage: "dark",
    thumb: "/v4/thumb-shaders.webp",
  },
  {
    id: "button-maker",
    title: "button maker",
    design: "one button, shaped by touching it: drag its corners and edges, type its label, pick one of four materials.",
    href: "https://captain-buttons.vercel.app",
    media: [{ kind: "live", src: "https://captain-buttons.vercel.app", poster: "/v4/buttons-live.webp", title: "button maker, live", scale: 1.15 }],
    stage: "full",
    thumb: "/v4/buttons-live.webp",
  },
  {
    id: "menufit",
    title: "menufit",
    design: "screens for a nutrition app: find the healthiest order near you, log it in one tap.",
    big: "1.5M",
    result: "people use the app these screens were designed for.",
    href: "/work",
    media: [
      { kind: "image", src: "/menufit/today-light.webp", w: 540, h: 1169, alt: "menufit today screen" },
      { kind: "image", src: "/menufit/the-hack-light.webp", w: 540, h: 1169, alt: "menufit hack screen" },
      { kind: "image", src: "/menufit/lunch-logged-light.webp", w: 540, h: 1169, alt: "menufit lunch logged screen" },
    ],
    stage: "split",
    thumb: "/menufit/today-light.webp",
  },
  {
    id: "ads",
    title: "free ads",
    design: "ads i made, unasked, for perplexity, cursor and vercel. one picture, one line each. spec work, not commissioned.",
    big: "24.9k",
    result: "views on the post, 522 likes and 276 bookmarks.",
    href: "https://x.com/jawadjalal/status/2123917295445848215",
    media: [
      { kind: "image", src: "/v4/ads-free-1.webp", w: 1080, h: 1350, alt: "perplexity ad: a stained glass ceiling, where knowledge begins" },
      { kind: "image", src: "/v4/ads-free-2.webp", w: 1080, h: 1350, alt: "cursor ad: a tower whose lit windows draw the logo, the new way to build software" },
      { kind: "image", src: "/v4/ads-free-3.webp", w: 1080, h: 1350, alt: "vercel ad: a triangular skylight in a courtyard, agentic infrastructure" },
      { kind: "image", src: "/v4/ads-free-4.webp", w: 1080, h: 1350, alt: "vercel ad: a triangle of shadow over mountains, from zero to millions" },
    ],
    stage: "row",
    thumb: "/v4/thumb-ads.webp",
  },
  {
    id: "okara",
    title: "okara teardown",
    design: "a week on their free tier, then a teardown designed and shipped in a day.",
    big: "won the internship",
    source: "the finding: credits went from 14 to 7 overnight, with nothing in the product saying why.",
    href: "/work",
    media: [{ kind: "image", src: "/okara/credits.webp", w: 1200, h: 750, alt: "okara credits screen from the teardown" }],
    stage: "split",
    thumb: "/okara/credits.webp",
  },
  {
    id: "launchpoint",
    title: "launchpoint post factory",
    design: "a growth tool: one topic in, a month of posts out, every number checked against launchpoint's own case studies.",
    big: "90 posts in 13.2 s",
    result: "on its last live run.",
    href: "https://jawadjalal.com/launchpoint",
    media: [{ kind: "film", src: "/v4/launchpoint.mp4", poster: "/v4/launchpoint.webp", zoom: 1.35, focus: "50% 40%" }],
    stage: "split",
    thumb: "/v4/launchpoint.webp",
  },
  {
    id: "captain-sidebar",
    title: "captain sidebar",
    design: "an open-source sidebar for agent apps: every run, every agent, one rail.",
    href: "https://captain-sidebar.vercel.app",
    media: [{ kind: "film", src: "/v4/sidebar.mp4", poster: "/v4/sidebar.webp", zoom: 1.7, focus: "0% 30%" }],
    stage: "pair",
    thumb: "/v4/sidebar.webp",
  },
  {
    id: "ignaru",
    title: "ignaru",
    design: "my agentic design app: agents design on a canvas you can edit.",
    href: "https://ignaru.com",
    media: [{ kind: "image", src: "/design/ignaru.webp", w: 1200, h: 630, alt: "ignaru, the design app" }],
    stage: "pair",
    thumb: "/design/ignaru.webp",
  },
];

/** The cards resting above the ask on the first screen, ready to be dragged in. */
export const HERO_CARDS = ["ads", "captain-shaders", "composer"];

/** More growth tools, one line each, after the launchpoint stage. */
export const TOOLS = [
  {
    id: "agent37-posts",
    title: "agent37 post studio",
    line: "one topic in, seven posts out, every claim fact-checked live.",
    href: "https://agent37-posts.vercel.app",
  },
  {
    id: "button-breakdowns",
    title: "button breakdowns",
    line: "turns any button into a breakdown post, read from its rendered styles.",
    href: "https://button-breakdowns.vercel.app",
  },
];

export const LINKS = {
  cal: "https://cal.com/jawad-jalal-hesqbk/15min",
  cv: "/jawad-jalal-cv.pdf",
  x: "https://x.com/jawadjalal",
  github: "https://github.com/jawadjalal",
  email: "hijawadjalal@gmail.com",
};
