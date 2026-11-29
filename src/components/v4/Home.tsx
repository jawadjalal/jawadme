import { Ask } from "./Ask";
import { Tile } from "./Tile";
import { LINKS, PIECES, TOOLS } from "./work";

// The home page: the story in a fixed column on the left, the work as a wall
// on the right. The ask lives in the column, always in reach, and takes any
// piece dragged into it.

export function Home() {
  return (
    <div className="v4">
      <aside className="col">
        <div className="col-top">
          <img className="face" src="/design/jawad-face-96.webp" alt="jawad's memoji" width={48} height={48} />
          <nav className="col-links" aria-label="elsewhere">
            <a href={LINKS.x} target="_blank" rel="noreferrer">x</a>
            <a href={LINKS.github} target="_blank" rel="noreferrer">github</a>
            <a href={LINKS.cv} target="_blank" rel="noreferrer">cv</a>
          </nav>
        </div>
        <h1 className="line">i&apos;m jawad, i&apos;m fifteen. i&nbsp;design things, build them, and get them&nbsp;seen.</h1>
        <Ask />
        <ul className="proof">
          <li>
            <a href="/composer">theo, on my composer post: &ldquo;the type of post that should get you a job&rdquo;</a>
          </li>
          <li>
            <a href="https://github.com/jawadjalal/composer" target="_blank" rel="noreferrer">the composer, open source on github</a>
          </li>
          <li>
            <a href="https://jawadjalal.com/launchpoint" target="_blank" rel="noreferrer">90 posts in 13.2 seconds, from my post factory</a>
          </li>
        </ul>
        <p className="col-foot">
          or <a href={LINKS.cal} target="_blank" rel="noreferrer">book 15 minutes</a> with me.
        </p>
      </aside>

      <main className="wall" id="work">
        <h2 className="sr">work</h2>
        {PIECES.map((p, i) => (
          <Tile key={p.id} p={p} index={i} />
        ))}

        <section className="grow" aria-labelledby="grow-h">
          <h2 id="grow-h" className="grow-line">i also build the tools that get work seen.</h2>
          <div className="grow-body">
            <div className="grow-film">
              <video src="/v4/agent37-demo.mp4" poster="/v4/agent37-demo.webp" muted loop playsInline autoPlay preload="none" width={1920} height={1080} aria-hidden="true" />
            </div>
            <ul className="tools">
              {TOOLS.map((t) => (
                <li key={t.id}>
                  <a href={t.href} target="_blank" rel="noreferrer">{t.title}</a>
                  <p>{t.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="hire" aria-labelledby="hire-h">
          <h2 id="hire-h">hiring?</h2>
          <p>
            i want to work as a design engineer or on growth, with a team that ships. i&apos;m in school in london, so
            it&apos;s evenings, weekends and holidays for now. <a href={LINKS.cv} target="_blank" rel="noreferrer">my cv</a> has the rest.
          </p>
        </section>

        <footer className="foot">
          <p>i also run ignura, a three-person studio.</p>
          <p>
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
