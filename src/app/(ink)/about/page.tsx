import type { Metadata } from "next";
import Link from "next/link";
import { Book } from "@/components/jj/Book";
import { Footer } from "@/components/jj/Shell";
import { TIMELINE } from "@/content/jj";
import { SITE } from "@/content/site";
import { IDENTITY } from "@/lib/profile";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "about",
  description: "Jawad Jalal. Founder and designer in London.",
  path: "/about",
});

// Every line here is already on the live site (the home page's three roles, the CV, the old About's Cosmos and Bevel line).
const BEFORE = { co: "Cosmos Models & Bevel", role: "Founder, 3D art team", when: "2024 to 2026", line: "Assets for Blade Ball and Fish It. 11B+ combined Roblox visits." };

export default function About() {
  return (
    <main>
      <article className="about">
        <img className="me" src={IDENTITY.avatar} alt="Jawad Jalal, drawn in ink" width={900} height={900} />
        <div className="say">
          <h1>I&apos;m Jawad. I design ads, websites and 3D, and I&apos;m building hypJam.</h1>
          <p>Based in London.</p>
          <div className="row">
            <Book src="about" className="btn pri" />
            <Link href="/ambitious" className="btn sec">Are you ambitious?</Link>
          </div>
        </div>
        <section className="path" aria-label="Experience">
          {[...TIMELINE.map((t) => ({ co: t.co, role: t.role, when: t.when, line: t.line, href: t.href })), { ...BEFORE, href: "" }].map((t) => {
            const inner = (
              <>
                <span className="tx">
                  <span className="co">{t.co}<span className="ro">{t.role}</span></span>
                  <span className="ln">{t.line}</span>
                </span>
                <span className="wh">{t.when}</span>
              </>
            );
            return t.href ? <a key={t.co} href={t.href} target="_blank" rel="noopener noreferrer">{inner}</a> : <div key={t.co} className="row-i">{inner}</div>;
          })}
        </section>
        <nav className="elsewhere" aria-label="Elsewhere">
          <a href="https://x.com/jawadjalal" target="_blank" rel="noopener noreferrer">X</a>
          <a href="https://github.com/jawadjalal" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/jawad-jalal-designs" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={SITE.cv} download>CV</a>
        </nav>
      </article>
      <Footer />
    </main>
  );
}
