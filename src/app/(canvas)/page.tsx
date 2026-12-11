import type { Metadata } from "next";
import Link from "next/link";
import { Drum } from "@/components/jj/Drum";
import { Open } from "@/components/jj/Open";
import { ScrollRead } from "@/components/jj/ScrollRead";
import { Shell } from "@/components/jj/Shell";
import { PANELS, STATEMENT, TIMELINE } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Jawad Jalal, founder of hypJam";
const DESCRIPTION =
  "Jawad Jalal is 15 and in London. He is building hypJam, organic growth for ambitious companies where you only pay for verified views.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

export default function Home() {
  return (
    <Shell>
      <link rel="preload" as="image" href={PANELS[0].img} media="(min-width: 861px)" fetchPriority="high" />
      <link rel="preload" as="image" href={PANELS[0].img.replace(/\.jpg$/, "-m.jpg")} media="(max-width: 860px)" fetchPriority="high" />
      <section className="hero">
        <h1>
          <span>I&apos;m Jawad. I&apos;m building hypJam.</span>
          <span className="dim">15, in London.</span>
        </h1>
        <div className="row">
          <Link href="/ambitious" className="btn sec">Are you ambitious?</Link>
          <Open kind="book" className="btn pri">Book a call</Open>
        </div>
        <Open kind="yc" className="yc-link">Are you a YC founder? →</Open>
      </section>
      <Drum panels={PANELS} />
      <ScrollRead paragraphs={STATEMENT} />
      <div className="exp">
        {TIMELINE.map((t) => (
          <a key={t.co} href={t.href} target="_blank" rel="noopener noreferrer">
            <span>
              <span className="co">{t.co}</span>
              <span className="ro">{t.role}</span>
            </span>
            <span className="wh">{t.when}</span>
          </a>
        ))}
      </div>
      <div className="gap160" />
    </Shell>
  );
}
