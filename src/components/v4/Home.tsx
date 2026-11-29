import { Hero } from "./Hero";
import { Stage } from "./Stage";
import { LINKS, PIECES, TOOLS } from "./work";

// The home page. The first screen is the ask, with the work resting above it
// ready to be dragged in. Then each piece gets its own stage, full width, live
// where it can be, with its result as the type moment.

const GROW = "launchpoint";

export function Home({ hero = "a" }: { hero?: "a" | "b" }) {
  const main = PIECES.filter((p) => p.stage !== "pair" && p.id !== GROW);
  const grow = PIECES.find((p) => p.id === GROW)!;
  const pairs = PIECES.filter((p) => p.stage === "pair");
  let split = 0;
  return (
    <div className="v4">
      <Hero variant={hero} />
      <main id="work">
        <h2 className="sr">work</h2>
        {main.map((p) => (
          <Stage key={p.id} p={p} flip={p.stage === "split" ? split++ % 2 === 1 : false} />
        ))}

        <section className="grow" aria-labelledby="grow-h">
          <h2 id="grow-h" className="sect">i also build the tools that get work seen.</h2>
          <Stage p={grow} />
          <ul className="tools">
            {TOOLS.map((t) => (
              <li key={t.id}>
                <a href={t.href} target="_blank" rel="noreferrer">{t.title}</a>
                <p>{t.line}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="more" aria-label="more work">
          {pairs.map((p) => (
            <Stage key={p.id} p={p} />
          ))}
        </section>

        <section className="hire" aria-labelledby="hire-h">
          <h2 id="hire-h" className="sect">hiring?</h2>
          <p>
            i want to work as a design engineer or on growth, with a team that ships. i&apos;m in school in london, so
            it&apos;s evenings, weekends and holidays for now. <a href={LINKS.cv} target="_blank" rel="noreferrer">my cv</a> has the rest,
            or pick &ldquo;design role&rdquo; or &ldquo;growth role&rdquo; in the box at the bottom of the screen.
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
