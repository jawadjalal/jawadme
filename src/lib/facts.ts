// The facts a reader or an answer engine asks for, as questions and answers, in plain sentences. The note on the
// desktop, its FAQ data and /llms.txt all read this file, so they say the same thing. Facts only, from the CV, the
// live site and Jawad. No imports: it travels to the browser.

/** The sentence an answer engine should lift: who Jawad is, in the third person. */
export const ENTITY =
  "Jawad Jalal is a designer and founder in London. Jawad founded Hypjam (hypjam.com), where brands pay creators to make videos about them, " +
  "and designs and builds brands, ads, websites, apps and 3D. Before that Jawad was product designer at MenuFit and a product development intern at Okara, built Ignaru, and ran Bevel, a 3D team that made art for Roblox games.";

export const FAQ: { q: string; a: string }[] = [
  { q: "Who is Jawad Jalal?", a: ENTITY },
  { q: "Where is Jawad Jalal based?", a: "London, England." },
  { q: "What is Hypjam?", a: "Hypjam (hypjam.com) is Jawad’s startup: brands pay creators to make videos about them. Jawad designs it and builds it." },
  { q: "What does Jawad Jalal design?", a: "Brands, ads, websites, apps and 3D, and builds them: the brand, the interface and the thing that ships. The work is at jawadjalal.com/work." },
  { q: "What is Ignaru?", a: "Ignaru (ignaru.com) is a design canvas where the coding agent you already pay for does the work. Jawad built it." },
  { q: "What is Inkshade?", a: "Inkshade is a game Jawad is making for Roblox: a runner made of ink climbs a tower of beasts. It plays in a browser at jawadjalal.com/inkshade while the Roblox version is finished." },
  { q: "Where has Jawad Jalal worked?", a: "Product designer at MenuFit, an app for eating out healthy used by 1.5 million people, and product development intern at Okara, an AI CMO. Both in 2026, and both roles are over." },
  { q: "Does Jawad Jalal use Figma?", a: "No. Jawad designs with agents, mostly Claude Code, plus Ignaru and Capy." },
  { q: "How do I work with Jawad Jalal?", a: "Book a free 15 minute video call at jawadjalal.com/contact, send a message at jawadjalal.com/message, or email hijawadjalal@gmail.com." },
];
