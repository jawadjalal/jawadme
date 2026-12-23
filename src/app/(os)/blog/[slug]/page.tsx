import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { POSTS, coverOf, postBySlug } from "@/content/posts";
import { IDENTITY } from "@/lib/profile";
import { JsonLd, PERSON_ID, X_HANDLE, abs } from "@/lib/seo";
import { Os } from "@/os/Os";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const revalidate = 1800;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  const url = `/blog/${p.slug}`, images = [{ url: `/og/blog-${p.slug}.png`, width: 1200, height: 630, alt: p.title }];
  return {
    title: { absolute: `${p.title}, by Jawad Jalal` },
    description: p.line,
    authors: [{ name: IDENTITY.properName, url: IDENTITY.site }],
    alternates: { canonical: url, types: { "application/rss+xml": "/blog/rss.xml" } },
    openGraph: { title: p.title, description: p.line, url, siteName: IDENTITY.properName, type: "article", publishedTime: p.date, authors: [IDENTITY.properName], images },
    twitter: { card: "summary_large_image", title: p.title, description: p.line, creator: X_HANDLE, images: images.map((i) => i.url) },
  };
}

export default async function PostPage({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const url = abs(`/blog/${p.slug}`);
  const ld: object[] = [
    { "@type": "BlogPosting", headline: p.title, description: p.line, datePublished: p.date, dateModified: p.date, url, mainEntityOfPage: url, image: abs(coverOf(p)), author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Blog", item: abs("/blog") }, { "@type": "ListItem", position: 2, name: p.title, item: url }] },
  ];
  if (p.faq) ld.push({ "@type": "FAQPage", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  return (
    <>
      <JsonLd data={ld} />
      <Os boot={{ app: "blog", arg: p.slug }} />
    </>
  );
}
