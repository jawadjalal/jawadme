// Metadata and structured data for the site group, in one place. Every page passes its own title, line and path, so
// its canonical URL, its Open Graph and X tags and its JSON-LD agree; the share picture comes from the page's own
// opengraph-image file. Facts come from src/content and src/lib/profile.ts only.

import type { Metadata } from "next";
import { SITE, TIMELINE } from "@/content/site";
import { laneLabel, type Project } from "@/content/work";
import type { Piece } from "@/lib/gallery";
import { IDENTITY, SOCIALS } from "@/lib/profile";

export const URL_ = IDENTITY.site;
export const abs = (path: string) => new URL(path, URL_).toString();
export const PERSON_ID = URL_ + "/#person";
export const SITE_ID = URL_ + "/#website";
export const HYPJAM_ID = "https://hypjam.com/#org";

const X = SOCIALS.find((s) => s.brand === "x");
/** The X account from profile.ts, for twitter:creator and the X link on /capy. */
export const X_HANDLE = X ? "@" + new URL(X.href).pathname.split("/")[1] : undefined;
export const X_HREF = X?.href;

/** The sentence an answer engine should lift: who he is, in the third person, built from the subheadline and the
 *  experience list. */
export const ENTITY =
  "jawad jalal lives in london and is the founder of hypjam (hypjam.com), organic growth for ambitious companies: creators post on tiktok, reels and shorts, and companies pay only for verified views. " +
  "he designs and builds products like hypjam end to end: the app, the landing page and the launch film, and he made ignaru, an agentic design app. " +
  "he was product designer at menufit, an 8-figure startup at 7-figure mrr, and a product development intern at okara, an 8-figure ai startup.";

export function meta({ title, description, path, type = "website" }: { title: string; description: string; path: string; type?: "website" | "article" | "profile" }): Metadata {
  const full = title + " · jawad jalal";
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: IDENTITY.properName, type, locale: "en_GB" },
    twitter: { card: "summary_large_image", creator: X_HANDLE, title: full, description },
  };
}

export const person = () => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: IDENTITY.properName,
  url: URL_,
  image: abs(SITE.portrait.src),
  email: "mailto:" + IDENTITY.email,
  jobTitle: "founder of hypjam",
  description: ENTITY,
  homeLocation: { "@type": "Place", name: "london, england" },
  address: { "@type": "PostalAddress", addressLocality: IDENTITY.locality, addressRegion: IDENTITY.region, addressCountry: IDENTITY.country },
  knowsAbout: ["product design", "web design", "front-end engineering", "advertising design", "art direction", "launch films"],
  worksFor: [{ "@id": HYPJAM_ID }, ...TIMELINE.filter((t) => t.now).map((t) => ({ "@type": "Organization", name: t.co, url: t.href }))],
  sameAs: SOCIALS.filter((s) => s.href.startsWith("https:")).map((s) => s.href),
});

export const hypjam = () => ({
  "@type": "Organization",
  "@id": HYPJAM_ID,
  name: "hypjam",
  url: "https://hypjam.com",
  founder: { "@id": PERSON_ID },
  description: "Organic growth for ambitious companies. Creators post on TikTok, Reels and Shorts, and you pay only for verified views.",
});

export const website = () => ({
  "@type": "WebSite",
  "@id": SITE_ID,
  url: URL_,
  name: IDENTITY.properName,
  alternateName: SITE.headline,
  description: SITE.line,
  inLanguage: "en-GB",
  publisher: { "@id": PERSON_ID },
});

export const caseWork = (p: Project) => ({
  "@type": "CreativeWork",
  "@id": abs("/work/" + p.slug) + "#work",
  name: p.name,
  headline: p.lines[0],
  description: p.lines.join(" "),
  url: abs("/work/" + p.slug),
  image: abs(p.cover.src),
  dateCreated: String(p.year),
  genre: laneLabel(p.lane),
  keywords: p.disciplines.join(", "),
  creator: { "@id": PERSON_ID },
  ...(p.link && !p.link.href.startsWith("/") ? { sameAs: p.link.href } : {}),
});

/** One picture at /w/<id>. Only pieces he made carry him as creator; the Bevel team's pieces are left out by callers. */
export const pieceWork = (p: Piece) => ({
  "@type": "VisualArtwork",
  "@id": abs("/w/" + p.id) + "#work",
  name: `${p.group}: ${p.line}`,
  description: p.alt,
  artform: p.kind,
  url: abs("/w/" + p.id),
  image: { "@type": "ImageObject", url: abs(p.src), width: p.w, height: p.h },
  creator: { "@id": PERSON_ID },
  isPartOf: { "@id": abs("/work") + "#gallery" },
});

/** One JSON-LD script. `<` is escaped so no string in the data can close the tag. */
export function JsonLd({ data }: { data: object | object[] }) {
  const graph = { "@context": "https://schema.org", "@graph": Array.isArray(data) ? data : [data] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />;
}
