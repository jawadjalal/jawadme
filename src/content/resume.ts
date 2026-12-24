// The resume, once. The window on jawadOS draws it, and scripts/cv.mjs prints it to public/jawad-jalal-cv.pdf
// (`npm run cv` after any change). Nothing here says or hints how old Jawad is: no school, no exams.

export type Job = { co: string; role: string; when: string; url?: string; points: string[] };
export const RESUME = {
  name: "Jawad Jalal",
  title: "Design engineer and founder in London",
  file: "/jawad-jalal-cv.pdf",
  contact: [
    ["hijawadjalal@gmail.com", "mailto:hijawadjalal@gmail.com"],
    ["jawadjalal.com", "https://jawadjalal.com"],
    ["x.com/jawadjalal", "https://x.com/jawadjalal"],
    ["linkedin.com/in/jawad-jalal-designs", "https://www.linkedin.com/in/jawad-jalal-designs"],
  ] as [say: string, href: string][],
  summary: "I design the product and then I write the code that ships it. I’m building Hypjam now. I’ve designed consumer apps used by millions, and I’m happiest owning a product from end to end.",
  jobs: [
    { co: "Hypjam", role: "Founder", when: "Now", url: "hypjam.com", points: ["I design it and I build it. It gets brands into people’s feeds."] },
    { co: "Ignaru", role: "Founder", when: "2026", url: "ignaru.com", points: ["A design canvas that opens your repo: circle what’s wrong and your own coding agent fixes it. Next.js, Supabase, WorkOS, usage based credits and a Tauri desktop app for Mac."] },
    { co: "Ignura", role: "Founder", when: "2026", url: "ignura.com", points: [
      "A design studio that builds startup websites from scratch, with launch pages live in about a week. Grew it to six figure ARR.",
      "Launch, design and growth work for Higgsfield, Okara, Splitting Point, Yummers and Hypjam.",
    ] },
    { co: "MenuFit", role: "Product designer", when: "2026", url: "menufit.com", points: ["Designed the core product of an app for eating out healthy, with 1.5 million users and seven figure ARR, across iOS and Android, light and dark."] },
    { co: "Okara", role: "Product development intern", when: "2026", url: "okara.ai", points: ["Got in with an unasked for product teardown: a week on the free tier, then three redesigns built as live React mockups. Okara’s launch got 14 million views."] },
    { co: "Nooli", role: "Head of product", when: "2026", points: ["First hire. Owned the product and the SwiftUI design system for an adaptive learning app."] },
    { co: "Bevel", role: "Founder", when: "Earlier", url: "bevel.team", points: ["A 3D art team that game studios hire by the job. Reached six figure ARR, running everything from sculpt to game ready asset."] },
  ] as Job[],
  builds: [
    ["Clicky Graph", "An interactive product demo for heyclicky.com on a hand rolled renderer of 3,000 elements."],
    ["claude-code-spend", "An open source tool that prices every token in local Claude Code transcripts."],
    ["Client sites", "Splitting Point, Vizzbees and KleoKlaw, designed and built from brief to launch."],
    ["Bidframe", "One of four builders at a hackathon. It reads a tender pack and flags what would disqualify the bid."],
    ["Weld", "An earlier product I founded: a hiring marketplace for Roblox studios."],
  ] as [name: string, line: string][],
  skills: [
    ["Design", "Product, interaction, design systems, brand identity, art direction, prototyping"],
    ["Build", "TypeScript, React, Next.js, Astro, Tailwind, Supabase, Vercel, SwiftUI, Tauri, Electron"],
    ["Growth", "Positioning, launches, landing pages, App Store assets, PostHog"],
    ["AI", "Claude Code, Codex, Cursor, products built on language models"],
    ["3D", "Blender, ZBrush, Substance, game ready assets"],
  ] as [name: string, line: string][],
  earlier: [
    ["Acquiblox", "Marketing and community growth, as CMO"],
    ["Basket Ent", "Acquisitions, then liveops"],
    ["World Ent", "3D artist on live Roblox titles"],
    ["SOF Agency", "PR, partnerships and crowdfunding for game studios"],
    ["Cosmos Models", "3D commissions"],
  ] as [name: string, line: string][],
};
