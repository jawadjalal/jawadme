import type { Metadata } from "next";
import Link from "next/link";
import { Book } from "@/components/jj/Book";
import { Shell } from "@/components/jj/Shell";
import { Arc } from "@/components/jj/Arc";
import { Light } from "@/components/jj/Light";
import { ARC, TIMELINE } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Jawad Jalal, founder of hypJam";
const DESCRIPTION = "Jawad Jalal is in London. He designs ads and builds hypJam, creator campaigns run by agents.";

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
      <section className="hero">
        <Light />
        <div className="copy">
          <h1>
            <span>I&apos;m Jawad.</span>
            <span>I&apos;m building hypJam.</span>
          </h1>
          <p className="lede">I design ads, websites and 3D. Based in London.</p>
          <div className="row">
            <Book src="hero" className="btn pri" />
            <Link href="/ambitious" className="btn sec">Are you ambitious?</Link>
          </div>
        </div>
        <img className="face" src="/design/jawad-ink.webp" alt="Jawad Jalal, drawn in ink" width={900} height={900} />
      </section>
      <Arc tiles={ARC} />
      <div className="all">
        <Link href="/work" className="btn sec">See all work</Link>
      </div>
      <section className="exp" aria-label="Experience">
        {TIMELINE.map((t) => (
          <a key={t.co} href={t.href} target="_blank" rel="noopener noreferrer">
            <img className="lg" src={t.logo} alt="" width={40} height={40} />
            <span className="tx">
              <span className="co">{t.co}<span className="ro">{t.role}</span></span>
              <span className="ln">{t.line}</span>
            </span>
            <span className="wh">{t.when}</span>
          </a>
        ))}
      </section>
    </Shell>
  );
}
