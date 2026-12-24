// One address of the desktop: its title and line for search and link previews, and the machine opened on it.

import type { Metadata } from "next";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { Os } from "./Os";
import { PAGES, type Page, type Path } from "./pages";

export function pageMeta(path: Path): Metadata {
  const p: Page = PAGES[path], images = p.og ? [{ url: `/og/${p.og}.jpg`, width: 1200, height: 630, alt: p.title }] : undefined;
  return {
    title: { absolute: p.title },
    description: p.line,
    alternates: { canonical: path, types: { "application/rss+xml": "/blog/rss.xml" } },
    openGraph: { title: p.title, description: p.line, url: path, siteName: IDENTITY.properName, locale: "en_GB", type: "website", ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title: p.title, description: p.line, creator: X_HANDLE, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

// these programs have no headline of their own, so their address is given one for search engines and screen readers
const UNTITLED = new Set(["photos", "film", "compass", "tools", "calendar", "blog", "inkshade", "mail"]);

export function Screen({ path }: { path: Path }) {
  const p: Page = PAGES[path];
  return <>{UNTITLED.has(p.app) && !p.arg ? <h1 className="sr">{p.title}</h1> : null}<Os boot={{ app: p.app, arg: p.arg }} /></>;
}
