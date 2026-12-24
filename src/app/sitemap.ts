import type { MetadataRoute } from "next";
import { REAL } from "@/content/work";
import { POSTS } from "@/lib/posts";
import { PIECES } from "@/lib/pieces";
import { abs } from "@/lib/seo";
import { PAGES } from "@/os/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const PRIORITY: Record<string, number> = { "/": 1, "/work": 0.9, "/about": 0.8, "/websites": 0.8 };
  return [
    ...Object.keys(PAGES).map((path) => ({ url: abs(path), priority: PRIORITY[path] ?? 0.6 })),
    ...REAL.map((p) => ({ url: abs("/work/" + p.slug), priority: 0.6, images: [abs(p.cover.src)] })),
    // every picture has an address of its own, with the picture named for image search
    ...PIECES.map((p) => ({ url: abs("/w/" + p.id), priority: 0.4, images: [abs(p.src)] })),
    { url: abs("/capy"), priority: 0.3 },
    { url: abs("/generator"), priority: 0.3 },
    { url: abs("/blog"), priority: 0.3 },
    ...POSTS.map((p) => ({ url: abs("/blog/" + p.slug), lastModified: new Date(p.date), priority: 0.3 })),
  ];
}
