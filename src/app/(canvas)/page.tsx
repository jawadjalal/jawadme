import type { Metadata } from "next";
import Link from "next/link";
import { Book } from "@/components/jj/Book";
import { Rise } from "@/components/jj/Rise";
import { Shell } from "@/components/jj/Shell";
import { Wall } from "@/components/jj/Wall";
import { AGENT, BUILT, HYPJAM, MENUFIT, MODES, OKARA, WALL } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import "@/styles/lego.css";

const TITLE = "Jawad Jalal, founder of hypJam";
const DESCRIPTION = "Jawad Jalal builds hypJam in London: creators post about your company and get paid per verified view, and an agent runs it.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** A brick: a flat colour with a darker side and a row of studs on top. */
function Brick({ c, className = "", children }: { c: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={"brick " + className} style={{ "--c": c } as React.CSSProperties}>
      {children}
    </div>
  );
}

function Stats({ rows }: { rows: string[][] }) {
  return (
    <dl className="stats">
      {rows.map(([n, l]) => (
        <div key={l}>
          <dt>{n}</dt>
          <dd>{l}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Home() {
  return (
    <Shell>
      <Rise />
      <section className="hero lg-hero">
        <img className="face" src="/design/jawad-memoji.webp" alt="Jawad's Memoji" width={112} height={112} />
        <h1>
          <span>I&apos;m Jawad.</span>
          <span>I&apos;m building hypJam.</span>
        </h1>
        <p className="lede">Creator marketing, paid per verified view and run by an agent.</p>
        <div className="row">
          <a href={HYPJAM.href} {...ext} className="btn pri">Open hypJam</a>
          <Book src="hero" className="btn sec" />
        </div>
      </section>

      <div className="lg-wrap film-wrap">
        <Brick c="#4f8df5" className="film">
          <video autoPlay muted loop playsInline preload="metadata" poster="/hypjam/film/flight-poster.jpg" aria-label="The hypJam launch film: a brick rocket lifts off, your next ad starts as a post">
            <source src="/hypjam/film/flight-phone.mp4" type="video/mp4" media="(max-width: 640px)" />
            <source src="/hypjam/film/flight.mp4" type="video/mp4" />
          </video>
        </Brick>
      </div>

      <section className="lg-wrap modes" aria-labelledby="modes-h">
        <div className="head" data-r>
          <h2 id="modes-h">UGC, clipping and ads.</h2>
          <p>Three ways creators grow your company on TikTok, Reels and Shorts.</p>
        </div>
        <div className="mgrid">
          {MODES.map((m, i) => (
            <figure key={m.key} className={"mode m-" + m.key} data-r style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
              <div className="pic">
                <img src={m.src} alt={m.alt} width={1280} height={1024} loading="lazy" decoding="async" />
              </div>
              <figcaption>
                <h3>{m.name}</h3>
                <p>{m.line}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="paid" aria-labelledby="paid-h">
        <div className="lg-wrap">
          <div className="head" data-r>
            <h2 id="paid-h">Paid per verified view.</h2>
            <p>Creators earn for the views that are real. You never pay for a bot.</p>
          </div>
          <div className="line">
            <figure className="step s-sieve" data-r>
              <img src="/hypjam/builds/bot-sieve.webp" alt="a brick sieve: blue bricks rest on a yellow grid while red bricks fall through" width={1280} height={1024} loading="lazy" decoding="async" />
              <figcaption>Every view is checked. Bots fall through.</figcaption>
            </figure>
            <figure className="step s-press" data-r style={{ "--d": "90ms" } as React.CSSProperties}>
              <img src="/hypjam/builds/coin-press.webp" alt="a brick coin press turning blue studs into stacks of green coins" width={1280} height={1024} loading="lazy" decoding="async" />
              <figcaption>The real ones are pressed into payouts.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="lg-wrap agent" aria-labelledby="agent-h">
        <div className="say" data-r>
          <h2 id="agent-h">An agent runs it.</h2>
          <p>You set the brief and approve what goes up. The agent does the rest, all day.</p>
          <a href={HYPJAM.href} {...ext} className="btn pri">See hypJam</a>
        </div>
        <ul className="jobs">
          {AGENT.map((a, i) => (
            <li key={a.icon} data-r style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
              <img src={`/hypjam/icons/${a.icon}.webp`} alt="" width={80} height={80} loading="lazy" />
              <span>{a.line}</span>
            </li>
          ))}
        </ul>
        <img className="tower" src="/hypjam/builds/milestone-tower.webp" alt="a brick bar chart climbing to a tower with a yellow beacon on top" width={1280} height={1024} loading="lazy" decoding="async" data-r />
      </section>

      <section className="lg-wrap before" aria-labelledby="before-h">
        <div className="bhead" data-r>
          <h2 id="before-h">Before hypJam.</h2>
          <img src="/hypjam/builds/parts-640.webp" alt="loose bricks laid out on a plate, ready to build" width={640} height={512} loading="lazy" />
        </div>

        <article className="job menufit" aria-labelledby="mf-h">
          <div className="txt" data-r>
            <a href={MENUFIT.href} {...ext} className="who">
              <img src={MENUFIT.logo} alt="" width={44} height={44} />
              <div>
                <h3 id="mf-h">MenuFit</h3>
                <span className="ro">{MENUFIT.role}</span>
              </div>
            </a>
            <p>{MENUFIT.line}</p>
            <Stats rows={MENUFIT.stats} />
          </div>
          <div className="stage" data-r style={{ "--d": "90ms" } as React.CSSProperties}>
            <div className="phones">
              {MENUFIT.screens.map((s) => (
                <img key={s.src} src={s.src} alt={s.alt} width={540} height={1169} loading="lazy" decoding="async" />
              ))}
            </div>
            <Brick c="#ffcf5c" className="base" />
          </div>
        </article>

        <article className="job okara" aria-labelledby="ok-h">
          <div className="stage" data-r>
            <Brick c="#ff6b6b" className="frame">
              <img src={OKARA.shot.src} alt={OKARA.shot.alt} width={OKARA.shot.w} height={OKARA.shot.h} loading="lazy" decoding="async" />
            </Brick>
          </div>
          <div className="txt" data-r style={{ "--d": "90ms" } as React.CSSProperties}>
            <a href={OKARA.href} {...ext} className="who">
              <img src={OKARA.logo} alt="" width={44} height={44} />
              <div>
                <h3 id="ok-h">Okara</h3>
                <span className="ro">{OKARA.role}</span>
              </div>
            </a>
            <p>{OKARA.line}</p>
            <Stats rows={OKARA.stats} />
          </div>
        </article>

        <div className="built">
          {BUILT.map((b, i) => (
            <a key={b.key} href={b.href} {...ext} className={"site b-" + b.key} data-r style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
              <div className="shot">
                <img src={b.src} alt={b.alt} width={1600} height={1000} loading="lazy" decoding="async" />
              </div>
              <div className="cap">
                <h3>{b.name}</h3>
                <span>{b.line}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="lg-wall" aria-labelledby="wall-h">
        <h2 id="wall-h" className="lg-wrap" data-r>Ads and design work.</h2>
        <Wall rows={WALL} />
        <div className="all">
          <Link href="/work" className="btn sec">See all work</Link>
        </div>
      </section>
    </Shell>
  );
}
