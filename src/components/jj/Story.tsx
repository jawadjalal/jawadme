// Who he is, in one paragraph with his own drawings in the line. Point at a drawing and the real thing shows, in colour.

import { STORY } from "@/content/jj";

export function Story() {
  return (
    <section className="story" aria-label="Who I am">
      <p>
        {STORY.map((b, i) =>
          typeof b === "string" ? (
            <span key={i}>{b}</span>
          ) : (
            <span key={i} className="bit">
              {b.t}
              {b.end}{" "}
              <a className="doodle" href={b.href} aria-label={b.see} {...(b.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <img src={`/ink/${b.ink}.webp`} alt="" width={256} height={256} loading="lazy" />
                {b.pic ? <img className="pop" src={b.pic} alt="" loading="lazy" style={{ aspectRatio: b.ratio }} /> : null}
              </a>{" "}
            </span>
          ),
        )}
      </p>
    </section>
  );
}
