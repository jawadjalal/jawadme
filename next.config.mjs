import { readFileSync } from "node:fs";

// his booking page: the one place it is written is src/content/booking.json
const { link: BOOK } = JSON.parse(readFileSync(new URL("./src/content/booking.json", import.meta.url), "utf8"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // metadata in the head for every reader, never streamed into the body: crawlers and audits read the head
  htmlLimitedBots: /.*/,
  images: {
    // AVIF first for every browser that takes it: the same picture at roughly half the bytes of WebP, which is most of
    // what a phone waits on before the first large paint
    formats: ["image/avif", "image/webp"],
    // /capy asks the optimizer for 256 and 640 wide copies of its pictures; keep them a week
    minimumCacheTTL: 604800,
    qualities: [75, 86, 90],
    remotePatterns: [
      { protocol: "https", hostname: "www.google.com" },
      { protocol: "https", hostname: "icons.duckduckgo.com" },
    ],
  },
  // the Jobbie hero pitch is a static folder in public/jobbie; its pages resolve assets through <base href="/jobbie/">
  // /magnitude is the Magnitude game (repo jawadjalal/game), served under the same base path on its own deployment
  // the game he took off the site (22 Dec): its page and every older address for it go home
  async redirects() {
    return [
      { source: "/cv", destination: "/resume", permanent: false },
      { source: "/cal", destination: BOOK, permanent: false },
      { source: "/call", destination: BOOK, permanent: false },
      { source: "/ads", destination: "/work", permanent: true },
      { source: "/work/okara", destination: "/", permanent: false },
      { source: "/work/menufit", destination: "/", permanent: false },
      { source: "/derelictdepths", destination: "/", permanent: false },
      { source: "/derelictdepths/:path*", destination: "/", permanent: false },
      { source: "/minelight", destination: "/", permanent: false },
      { source: "/minelight/:path*", destination: "/", permanent: false },
      { source: "/mine-for-light", destination: "/", permanent: false },
      { source: "/reading/:path*", destination: "/", permanent: false },
      { source: "/fracture", destination: "/", permanent: false },
      { source: "/fracture/:path*", destination: "/", permanent: false },
      { source: "/work/fracture", destination: "/work", permanent: false },
      { source: "/work/derelict-depths", destination: "/", permanent: false },
    ];
  },
  // the desktop's drawings: kept for a day without asking, and used while a newer one is fetched after that
  async headers() {
    return ["/os/:path*", "/ink/:path*", "/work/:path*.webp", "/sites/:path*", "/ads/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] }));
  },
  async rewrites() {
    return [
      { source: "/jobbie", destination: "/jobbie/journey.html" },
      // the T3 Code page, an unofficial design concept: a static folder in public/t3, built from its own Vite project
      { source: "/t3", destination: "/t3/index.html" },
      // Pitcher, redrawn: an unofficial redesign of trypitcher.co, a static app in public/pitcher that routes itself
      { source: "/pitcher", destination: "/pitcher/index.html" },
      { source: "/pitcher/:path*", destination: "/pitcher/index.html" },
      // Codence Lab, redrawn: an unofficial concept site, one self-contained page in public/codence
      { source: "/codence", destination: "/codence/index.html" },
      { source: "/composer", destination: "/composer/index.html" },
      { source: "/composer/", destination: "/composer/index.html" },
      { source: "/composer/demo", destination: "/composer/demo.html" },
      { source: "/composer/docs", destination: "/composer/docs.html" },
      { source: "/magnitude", destination: "https://magnitude-game.vercel.app/magnitude" },
      { source: "/magnitude/:path*", destination: "https://magnitude-game.vercel.app/magnitude/:path*" },
      // the Launchpoint post factory: its own deployment, served under the same base path; the model key and access
      // code stay in that project's functions
      { source: "/launchpoint", destination: "https://launchpoint-posts.vercel.app/launchpoint" },
      { source: "/launchpoint/:path*", destination: "https://launchpoint-posts.vercel.app/launchpoint/:path*" },
    ];
  },
};
export default nextConfig;
