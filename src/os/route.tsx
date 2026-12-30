// One address of the desktop: its title and line for search and link previews, and the machine opened on it.

import type { Metadata } from "next";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { Os } from "./Os";
import { PAGES, type Page, type Path } from "./pages";

export function pageMeta(path: Path): Metadata {
  const p: Page = PAGES[path];
  return {
    title: { absolute: p.title },
    description: p.line,
    alternates: { canonical: path },
    openGraph: { title: p.title, description: p.line, url: path, siteName: IDENTITY.properName, locale: "en_GB", type: "website" },
    twitter: { card: "summary_large_image", title: p.title, description: p.line, creator: X_HANDLE },
  };
}

// these programs have no headline of their own, so their address is given one for search engines and screen readers
const UNTITLED = new Set(["photos", "studio", "compass", "tools", "calendar", "mail"]);

export function Screen({ path }: { path: Path }) {
  const p: Page = PAGES[path];
  return <>{UNTITLED.has(p.app) ? <h1 className="sr">{p.title}</h1> : null}<Os boot={{ app: p.app, arg: p.arg }} /></>;
}
