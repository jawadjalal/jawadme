import type { Metadata } from "next";
import { Face } from "@/components/jj/Face";
import { Footer } from "@/components/jj/Shell";
import { OI, TIMELINE } from "@/content/jj";
import { SITE } from "@/content/site";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "about",
  description: "Jawad Jalal. Founder and designer in London.",
  path: "/about",
});

export default function About() {
  return (
    <>
      <main className="about">
        <header>
          <Face says={OI} />
          <h1>I design it, then I build it.</h1>
          <p>Ads, websites, apps and 3D, from London. Lately all of it goes into hypJam.</p>
        </header>
        <section aria-label="Where I've worked">
          {TIMELINE.map((t) => (
            <a key={t.co} className="job" href={t.href} target="_blank" rel="noopener noreferrer">
              <img src={`/ink/${t.ink}.webp`} alt="" width={256} height={256} loading="lazy" />
              <span>
                <b>{t.co}</b>
                <span className="dim">{t.role}, {t.when.toLowerCase()}</span>
              </span>
              <span className="long">{t.long}</span>
            </a>
          ))}
        </section>
        <nav className="else" aria-label="Elsewhere">
          <a className="btn sec" href={SITE.cv} download>My CV</a>
          <a className="btn sec" href="https://x.com/jawadjalal" target="_blank" rel="noopener noreferrer">X</a>
          <a className="btn sec" href="https://github.com/jawadjalal" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="btn sec" href="https://www.linkedin.com/in/jawad-jalal-designs" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </nav>
      </main>
      <Footer />
    </>
  );
}
