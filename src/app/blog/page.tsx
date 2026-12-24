import Link from "next/link";
import type { Metadata } from "next";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { formatDate, POSTS } from "@/lib/posts";

const TITLE = `Blog by ${IDENTITY.properName}`;
const DESCRIPTION =
  "notes from jawad jalal on design, building products and launching apps with ignura.";
const URL = `${IDENTITY.site}/blog`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: IDENTITY.properName,
    type: "website",
    images: [{ url: "/og/blog.png", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: "summary_large_image", creator: X_HANDLE, images: ["/og/blog.png"] },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: TITLE,
  url: URL,
  author: { "@type": "Person", name: IDENTITY.properName, url: IDENTITY.site },
  blogPost: POSTS.map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    url: `${URL}/${p.slug}`,
    datePublished: p.date,
  })),
};

export default function BlogIndex() {
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <main className="amb blog">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <h1>Blog</h1>
      {posts.map((p) => (
        <Link key={p.slug} href={`/blog/${p.slug}`} className="post-row">
          <h2>{sentence(p.title)}</h2>
          <time dateTime={p.date}>{formatDate(p.date)}</time>
        </Link>
      ))}
    </main>
  );
}

const sentence = (s: string) => s.replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/\bi\b/g, "I").replace("ignura", "Ignura");
