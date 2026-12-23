import type { MetadataRoute } from "next";
import { POSTS, coverOf } from "@/content/posts";
import { REAL } from "@/content/work";
import { PIECES } from "@/lib/pieces";
import { abs } from "@/lib/seo";
import { FILM } from "@/os/film";
import { PAGES } from "@/os/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const PRIORITY: Record<string, number> = { "/": 1, "/work": 0.9, "/about": 0.8, "/blog": 0.8, "/websites": 0.7 };
  return [
    ...Object.keys(PAGES).map((path) => ({
      url: abs(path), priority: PRIORITY[path] ?? 0.6,
      ...(path === "/film" ? { videos: [{ title: PAGES["/film"].title, description: PAGES["/film"].line, thumbnail_loc: abs(FILM.poster), content_loc: abs(FILM.src) }] } : {}),
    })),
    ...POSTS.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: new Date(p.date), priority: 0.6, images: [abs(coverOf(p))] })),
    ...PIECES.map((p) => ({ url: abs("/w/" + p.id), priority: 0.4, images: [abs(p.src)] })),
    ...REAL.map((p) => ({ url: abs("/work/" + p.slug), priority: 0.4 })),
    { url: abs("/capy"), priority: 0.3 },
    { url: abs("/generator"), priority: 0.3 },
  ];
}
