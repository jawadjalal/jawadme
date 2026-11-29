// The wall, as data. Every piece carries both halves: what was designed, and
// the result it moved. A piece with no sourced result shows the design alone:
// nothing here gets a number that isn't in ~/Documents/career/PROOF.md.

export type Media =
  | { kind: "live"; src: string; poster: string; title: string }
  | { kind: "film"; src: string; poster: string }
  | { kind: "image"; src: string; w: number; h: number; alt: string };

export type Piece = {
  id: string;
  title: string;
  /** What it is, in one sentence. */
  design: string;
  /** The result at display size: the number a visitor should leave with. */
  big?: string;
  /** The sourced result, said plainly. Absent when there is none yet. */
  result?: string;
  /** Where the result came from, shown small. */
  source?: string;
  href: string;
  media: Media[];
  /** Grid layout on the wall. */
  shape: "full" | "split" | "pair" | "wide" | "narrow" | "strip";
  /** A thumbnail for the token the ask shows. */
  thumb: string;
};

export const PIECES: Piece[] = [
  {
    id: "soft-trash",
    title: "soft trash",
    design: "a trash button with a membrane. drag a card in and it swallows it; undo spits it back out. open source.",
    href: "https://soft-trash.vercel.app",
    media: [{ kind: "live", src: "https://soft-trash.vercel.app", poster: "/v4/soft-trash-live.webp", title: "soft trash, live" }],
    shape: "full",
    thumb: "/v4/soft-trash-live.webp",
  },
  {
    id: "composer",
    title: "composer",
    design: "an open-source composer for agent apps. installs from the shadcn registry, 15 kB core, zero axe violations.",
    big: "23.9k views",
    result: "and 258 likes on the launch post.",
    source: "theo replied: “this is the type of post that should get you a job imo.”",
    href: "/composer",
    media: [{ kind: "film", src: "/v4/composer-film.mp4", poster: "/v4/composer-film.webp" }],
    shape: "split",
    thumb: "/v4/composer-film.webp",
  },
  {
    id: "ambitious",
    title: "ambitious",
    design: "a gcse revision app i designed and built, and revise with. it marks your working the way an examiner would.",
    href: "https://useambitious.com",
    media: [
      { kind: "film", src: "/v4/ambitious-wrong-to-fixed.mp4", poster: "/v4/ambitious-wrong-to-fixed.webp" },
      { kind: "film", src: "/v4/ambitious-flashcard-recall.mp4", poster: "/v4/ambitious-flashcard-recall.webp" },
    ],
    shape: "pair",
    thumb: "/v4/ambitious-wrong-to-fixed.webp",
  },
  {
    id: "captain-shaders",
    title: "captain shaders",
    design: "a real photograph, one base and one finish. 24 recipes on a 3.8 kB webgl engine. open source.",
    href: "https://captain-shaders.vercel.app",
    media: [{ kind: "live", src: "https://captain-shaders.vercel.app", poster: "/v4/shaders.webp", title: "captain shaders, live" }],
    shape: "wide",
    thumb: "/v4/shaders.webp",
  },
  {
    id: "button-maker",
    title: "button maker",
    design: "one button, shaped by touching it: drag its corners and edges, type its label, pick one of four materials.",
    href: "https://captain-buttons.vercel.app",
    media: [{ kind: "film", src: "/v4/button-maker.mp4", poster: "/v4/button-maker.webp" }],
    shape: "narrow",
    thumb: "/v4/button-maker.webp",
  },
  {
    id: "menufit",
    title: "menufit",
    design: "screens for a nutrition app: find the healthiest order near you, log it in one tap.",
    big: "1.5m users",
    result: "on the app these screens were designed for.",
    href: "/work",
    media: [
      { kind: "image", src: "/menufit/today-light.webp", w: 540, h: 1169, alt: "menufit today screen" },
      { kind: "image", src: "/menufit/the-hack-light.webp", w: 540, h: 1169, alt: "menufit hack screen" },
      { kind: "image", src: "/menufit/lunch-logged-light.webp", w: 540, h: 1169, alt: "menufit lunch logged screen" },
      { kind: "image", src: "/menufit/nearby-light.webp", w: 540, h: 1169, alt: "menufit nearby screen" },
    ],
    shape: "strip",
    thumb: "/menufit/today-light.webp",
  },
  {
    id: "ads",
    title: "ads",
    design: "spec ads for startups i'd like to work with. one picture, one line.",
    href: "/work",
    media: [
      { kind: "image", src: "/ads/best/cursor-review.webp", w: 960, h: 1200, alt: "spec ad for cursor: ready for review" },
      { kind: "image", src: "/ads/best/outpace-ship.webp", w: 960, h: 1200, alt: "spec ad for outpace" },
      { kind: "image", src: "/ads/best/dreamstate-found.webp", w: 960, h: 1200, alt: "spec ad for dreamstate" },
      { kind: "image", src: "/ads/best/shown-liftoff.webp", w: 960, h: 1200, alt: "spec ad for shown" },
    ],
    shape: "strip",
    thumb: "/ads/best/cursor-review-480.webp",
  },
  {
    id: "okara",
    title: "okara teardown",
    design: "a week on their free tier, then a teardown designed and shipped in a day.",
    big: "won the internship",
    source: "the finding: credits went from 14 to 7 overnight, with nothing in the product saying why.",
    href: "/work",
    media: [{ kind: "image", src: "/okara/credits.webp", w: 1200, h: 750, alt: "okara credits screen from the teardown" }],
    shape: "split",
    thumb: "/okara/credits.webp",
  },
  {
    id: "captain-sidebar",
    title: "captain sidebar",
    design: "an open-source sidebar for agent apps: every run, every agent, one rail.",
    href: "https://captain-sidebar.vercel.app",
    media: [{ kind: "film", src: "/v4/captain-sidebar.mp4", poster: "/v4/captain-sidebar.webp" }],
    shape: "narrow",
    thumb: "/v4/captain-sidebar.webp",
  },
  {
    id: "ignaru",
    title: "ignaru",
    design: "my agentic design app. you describe it, agents design it on a canvas you can edit.",
    href: "https://ignaru.com",
    media: [{ kind: "image", src: "/design/ignaru.webp", w: 1200, h: 630, alt: "ignaru, the design app" }],
    shape: "wide",
    thumb: "/design/ignaru.webp",
  },
];

/** The growth track: tools that get work seen. */
export const TOOLS = [
  {
    id: "agent37-posts",
    title: "agent37 post studio",
    line: "one topic in, seven posts out, every claim fact-checked live.",
    href: "https://agent37-posts.vercel.app",
  },
  {
    id: "launchpoint",
    title: "launchpoint post factory",
    line: "90 posts in 13.2 seconds on its last live run, every number checked against their case studies.",
    href: "https://jawadjalal.com/launchpoint",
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
