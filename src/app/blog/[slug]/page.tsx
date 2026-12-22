import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { formatDate, postBySlug, POSTS } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  const url = `${IDENTITY.site}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: IDENTITY.properName, url: IDENTITY.site }],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: IDENTITY.properName,
      type: "article",
      publishedTime: post.date,
      authors: [IDENTITY.properName],
      images: [{ url: `/og/blog-${post.slug}.png`, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", creator: X_HANDLE, images: [`/og/blog-${post.slug}.png`] },
  };
}

export default async function PostPage({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const url = `${IDENTITY.site}/blog/${post.slug}`;
  const author = { "@type": "Person", name: IDENTITY.properName, url: IDENTITY.site };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      author,
      publisher: author,
      url,
      mainEntityOfPage: url,
      image: `${IDENTITY.site}/og/blog-${post.slug}.png`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: IDENTITY.properName, item: IDENTITY.site },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${IDENTITY.site}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <main className="amb post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1>{post.title}</h1>
      <p className="dim"><time dateTime={post.date}>{formatDate(post.date)}</time></p>
      {post.body}
      <h2>questions</h2>
      {post.faq.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
      <div className="row"><Link href="/blog" className="btn sec">All posts</Link></div>
    </main>
  );
}
