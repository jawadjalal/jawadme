// The words and pictures on the home page, /ambitious and the three call modals. Facts only from
// ~/Documents/career/PROOF.md and the captain's site decisions: no client, number or quote that is not there.

export const HYPJAM = { name: "hypJam", href: "https://hypjam.com", line: "Organic growth for ambitious companies." };

export type Panel = { img: string; t: string; d: string; r: string; rs?: string; href?: string; alt: string };

/** The carousel, in order. hypJam leads; his ads are mixed in between the cards about him. */
export const PANELS: Panel[] = [
  { img: "/jj/panels/founder.jpg", t: "hypJam", d: "The company I'm building", r: "Founder", rs: "hypjam.com", href: HYPJAM.href, alt: "The hypJam wordmark" },
  { img: "/jj/panels/hj-review.jpg", t: "Review", d: "Approve a creator's post in one click", r: "hypJam", rs: "Product", href: HYPJAM.href, alt: "hypJam's post review card" },
  { img: "/jj/panels/ad-shown-told.jpg", t: "Shown Media", d: "Shown, not told", r: "Ad", rs: "Designed by me", alt: "An ad for Shown Media" },
  { img: "/jj/panels/who.jpg", t: "Jawad Jalal", d: "15, in London", r: "Designer", rs: "and builder", alt: "Jawad Jalal, 15, in London" },
  { img: "/jj/panels/hj-botcheck.jpg", t: "Bot check", d: "Bot views never reach the payout", r: "hypJam", rs: "Product", href: HYPJAM.href, alt: "hypJam's bot check" },
  { img: "/jj/panels/ad-hyperspell.jpg", t: "Hyperspell", d: "A brain for your company", r: "Ad", rs: "Designed by me", alt: "An ad for Hyperspell" },
  { img: "/jj/panels/composer.jpg", t: "Composer", d: "A chat composer for React, open source", r: "23.9k", rs: "Launch views", href: "/composer", alt: "Composer: 23.9k views on the launch post" },
  { img: "/jj/panels/ad-whop-blimp.jpg", t: "Whop", d: "The blimp", r: "Ad", rs: "Designed by me", alt: "An ad for Whop" },
  { img: "/jj/panels/hj-payouts.jpg", t: "Payouts", d: "Approve, then pay everyone at once", r: "hypJam", rs: "Product", href: HYPJAM.href, alt: "hypJam's payout run" },
  { img: "/jj/panels/ad-outpace-corners.jpg", t: "Outpace", d: "No corners cut", r: "Ad", rs: "Designed by me", alt: "An ad for Outpace" },
  { img: "/jj/panels/timeline.jpg", t: "Experience", d: "hypJam, MenuFit, Okara", r: "Now", rs: "hypJam", alt: "Founder of hypJam; before that MenuFit and Okara" },
  { img: "/jj/panels/ad-offense.jpg", t: "Offense", d: "Give your agent a swarm", r: "Ad", rs: "Designed by me", alt: "An ad for Offense" },
];

export const TIMELINE = [
  { co: "hypJam", role: "Founder", when: "Now", href: HYPJAM.href },
  { co: "MenuFit", role: "Product designer", when: "Before", href: "https://menufit.com" },
  { co: "Okara", role: "Product development intern", when: "Before", href: "https://okara.ai" },
];

export const STATEMENT = [
  "I'm Jawad. I'm 15, in London, and I design and build things.",
  "Right now that's hypJam. Creators post about your company on TikTok, Reels and Shorts. Every view is checked, and you pay only for the real ones.",
  "Before that I was a product designer at MenuFit and an intern at Okara. I make ads for startups, and 3D art for Blade Ball and Fish It on Roblox.",
];

export const AMBITIOUS = {
  title: "Are you ambitious?",
  body: [
    "I'm 15 and I build things in London. Right now that's hypJam: creators post about your company on TikTok, Reels and Shorts, and you pay only for the views that are real.",
    "I learned by shipping. I got my internship at Okara by using their free tier for a week, then sending them a teardown I built in a day. Nobody asked me to.",
    "That's who I want to talk to. You're building something, you're impatient about it, and you don't wait for permission. Tell me what you're working on and where it's stuck. I'll tell you what I'd do. Fifteen minutes, and you'll know if I'm useful.",
  ],
};

export const YC = {
  code: "YC10",
  points: ["Creators post about you on TikTok, Reels and Shorts", "Bots and reposts come out before anything is paid", "You pay only for verified views"],
};
