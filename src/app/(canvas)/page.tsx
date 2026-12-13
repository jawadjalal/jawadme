import type { Metadata } from "next";
import { Book } from "@/components/jj/Book";
import { Rise } from "@/components/jj/Rise";
import { Shell } from "@/components/jj/Shell";
import { Ring } from "@/components/jj/Ring";
import { BUILD, HYPJAM, MENUFIT, OKARA, RING } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import "@/styles/lego.css";
import "@/styles/ring.css";

const TITLE = "Jawad Jalal, designer and builder of hypjam";
const DESCRIPTION = "Jawad Jalal designs and builds products like hypjam: the app, the landing page and the launch film. Clipping apps, creator platforms and landing pages, from London.";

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
          <span>I design and build products like hypjam.</span>
        </h1>
        <p className="lede">Apps, landing pages and launch films, designed and shipped end to end.</p>
        <div className="row">
          <Book src="hero" className="btn pri" />
          <a href={HYPJAM.href} {...ext} className="btn sec">See hypjam</a>
        </div>
      </section>

      <Ring cards={RING} label="My work: hypjam, Ignaru and brand ads" />

      <section className="lg-wrap build" aria-labelledby="build-h">
        <div className="say" data-r>
          <h2 id="build-h">What I build.</h2>
          <p>I designed and built hypjam&apos;s app, its landing page and its launch film. I can build yours.</p>
          <Book src="build" className="btn pri" />
        </div>
        <ul className="jobs">
          {BUILD.map((b, i) => (
            <li key={b.name} data-r style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
              <img src={b.src} alt={b.alt} width={1280} height={1024} loading="lazy" decoding="async" />
              <span>
                <b>{b.name}</b>
                <em>{b.line}</em>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="lg-wrap before" aria-labelledby="before-h">
        <div className="bhead" data-r>
          <h2 id="before-h">Before hypjam.</h2>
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

      </section>
    </Shell>
  );
}
