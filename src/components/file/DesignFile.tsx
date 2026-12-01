"use client";

// The home page as a design file. A dark canvas of frames scrolls natively in the middle; the layers panel on the
// left lists every frame; the inspector on the right shows the selected frame's facts. Selecting a frame draws
// its handles and size, and a frame with a live page swaps its picture for the real thing. Phones keep one
// column and open the layers and the inspector as sheets.

import { useCallback, useEffect, useRef, useState } from "react";
import { ALL, BOOK, SECTIONS, type Frame as F } from "@/content/file";
import { IDENTITY } from "@/lib/profile";

type Sel = (typeof ALL)[number] | null;
const byId = (id: string) => ALL.find((f) => f.id === id) ?? null;

export function DesignFile() {
  const [sel, setSel] = useState<Sel>(null);
  const [inView, setInView] = useState<string>("work");
  const [layers, setLayers] = useState(false); // the layers sheet, on phones
  const [open, setOpen] = useState<Record<string, boolean>>({ work: true, ads: false, about: true, pricing: true });
  const canvas = useRef<HTMLDivElement>(null);

  const select = useCallback((id: string | null, scroll = false) => {
    const f = id ? byId(id) : null;
    setSel(f);
    try {
      history.replaceState(null, "", f ? `#${f.id}` : location.pathname);
    } catch {}
    if (!f) return;
    if (scroll) setOpen((o) => ({ ...o, [f.section]: true }));
    // on phones the inspector is a sheet over the lower half, so the frame moves up under the header, clear of it
    const narrow = window.innerWidth <= 1100;
    if (scroll || narrow) {
      const el = document.getElementById(`f-${f.id}`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const top = narrow ? 60 : Math.max(60, (window.innerHeight - r.height) / 2);
      window.scrollTo({ top: window.scrollY + r.top - top, behavior: "smooth" });
    }
  }, []);

  // a shared link opens with its frame selected
  useEffect(() => {
    const id = location.hash.slice(1);
    if (byId(id)) requestAnimationFrame(() => select(id, true));
  }, [select]);

  // which section is in view, for the tab bar and the layers panel
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setInView((e.target as HTMLElement).dataset.section!)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-section]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // videos play while they're on screen, and stop off it
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            v.preload = "auto";
            v.play().catch(() => {});
          } else v.pause();
        }),
      { threshold: 0.35 },
    );
    document.querySelectorAll(".df-frame video").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        select(null);
        setLayers(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  const go = (id: string) => {
    setLayers(false);
    document.getElementById(`s-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={`df${sel ? " df-has-sel" : ""}${layers ? " df-layers-open" : ""}`}>
      {/* left: the file and its layers */}
      <aside className="df-left" aria-label="layers">
        <header className="df-file">
          <img src="/design/jawad-memoji.webp" alt="" width={20} height={20} />
          <b>jawad jalal</b>
          <span>portfolio</span>
          <button type="button" className="df-x" onClick={() => setLayers(false)} aria-label="close layers">
            ×
          </button>
        </header>
        <p className="df-h">layers</p>
        <ul className="df-tree">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={`df-row df-sec${inView === s.id ? " now" : ""}`}
                onClick={() => {
                  setOpen((o) => ({ ...o, [s.id]: !o[s.id] }));
                  go(s.id);
                }}
                aria-expanded={!!open[s.id]}
              >
                <svg className={`df-chev${open[s.id] ? " on" : ""}`} viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M3.5 2 7 5 3.5 8" />
                </svg>
                <svg className="df-ico" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" />
                </svg>
                {s.name}
                <i>{s.frames.length}</i>
              </button>
              {open[s.id] ? (
                <ul>
                  {s.frames.map((f) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        className={`df-row df-leaf${sel?.id === f.id ? " on" : ""}`}
                        onClick={() => {
                          setLayers(false);
                          select(f.id, true);
                        }}
                      >
                        {f.logo ? (
                          <img className="df-logo" src={f.logo} alt="" width={14} height={14} />
                        ) : (
                          <svg className="df-ico" viewBox="0 0 12 12" aria-hidden="true">
                            <rect x="1.5" y="2.5" width="9" height="7" rx="1" />
                          </svg>
                        )}
                        {f.name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </aside>

      {/* the canvas */}
      <main
        ref={canvas}
        className="df-canvas"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest(".df-frame, a, button")) select(null);
        }}
      >
        <header className="df-top">
          <button type="button" className="df-layers-btn" onClick={() => setLayers(true)} aria-label="layers">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 2 14 5.2 8 8.4 2 5.2Z M2 8.4l6 3.2 6-3.2" />
            </svg>
          </button>
          <b>jawad jalal</b>
          <span>design engineer, london</span>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} id={`s-${s.id}`} data-section={s.id} className={`df-sec-wrap df-${s.id}`}>
            <h2 className="df-sec-name">{s.name}</h2>
            <div className="df-grid">
              {s.frames.map((f) => (
                <Frame key={f.id} f={f} on={sel?.id === f.id} onPick={() => select(f.id)} />
              ))}
            </div>
          </section>
        ))}
        <footer className="df-foot">
          <a href={BOOK}>book a call</a>
          <a href={`mailto:${IDENTITY.email}`}>{IDENTITY.email}</a>
          <a href="https://x.com/jawadjalal" target="_blank" rel="noopener">
            x.com/jawadjalal
          </a>
        </footer>
      </main>

      {/* right: the inspector */}
      <aside className="df-right" aria-label="inspector">
        {sel ? <Inspect f={sel} onClose={() => select(null)} /> : <Idle />}
      </aside>

      {/* the bar along the bottom: sections, and the one thing to do */}
      <nav className="df-bar" aria-label="sections">
        {SECTIONS.map((s) => (
          <button key={s.id} type="button" className={inView === s.id ? "on" : ""} onClick={() => go(s.id)}>
            {s.name}
          </button>
        ))}
        <a className="df-cta" href={BOOK}>
          book a call
        </a>
      </nav>
      <div className="df-scrim" onClick={() => setLayers(false)} aria-hidden="true" />
    </div>
  );
}

function Frame({ f, on, onPick }: { f: F; on: boolean; onPick: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);
  const live = on && !!f.live;

  // a live page renders at desktop width and scales down to the frame
  useEffect(() => {
    if (!live || !box.current) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 1440));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [live]);
  useEffect(() => setReady(false), [live]);

  return (
    <figure id={`f-${f.id}`} className={`df-frame df-${f.span ?? "half"}${on ? " on" : ""}`}>
      <figcaption className="df-label">
        {f.logo ? <img src={f.logo} alt="" width={12} height={12} /> : null}
        {f.name}
        {live ? <em>live</em> : null}
      </figcaption>
      <div
        ref={box}
        className={`df-box df-k-${f.kind}`}
        style={{ aspectRatio: `${f.w} / ${f.h}` }}
        onClick={on ? undefined : onPick}
        role={on ? undefined : "button"}
        tabIndex={on ? -1 : 0}
        aria-label={on ? undefined : `select ${f.name}`}
        onKeyDown={(e) => {
          if (!on && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onPick();
          }
        }}
      >
        <Body f={f} />
        {live ? (
          <iframe
            src={f.live}
            title={`${f.name}, live`}
            className={ready ? "in" : ""}
            onLoad={() => setReady(true)}
            style={{ width: 1440, height: (1440 * f.h) / f.w, transform: `scale(${scale})` }}
            loading="lazy"
          />
        ) : null}
        {on ? (
          <>
            <i className="df-h1" />
            <i className="df-h2" />
            <i className="df-h3" />
            <i className="df-h4" />
            <span className="df-size">
              {f.w} × {f.h}
            </span>
          </>
        ) : null}
      </div>
    </figure>
  );
}

function Body({ f }: { f: F }) {
  switch (f.kind) {
    case "video":
      return (
        <video muted loop playsInline preload="none" poster={f.poster} aria-label={f.name}>
          <source src={`${f.src}.webm`} type="video/webm" />
          <source src={`${f.src}.mp4`} type="video/mp4" />
        </video>
      );
    case "image":
      return <img src={f.src} alt={`${f.name}: ${f.line}`} loading="lazy" draggable={false} />;
    case "phones":
      return (
        <div className="df-phones">
          {f.screens!.map((s) => (
            <img key={s} src={s} alt="" loading="lazy" draggable={false} />
          ))}
        </div>
      );
    case "memoji":
      return (
        <div className="df-me">
          <img src={f.src} alt="jawad jalal's memoji" draggable={false} />
          <p>
            jawad jalal<span>design engineer, london</span>
          </p>
        </div>
      );
    case "about":
      return (
        <div className="df-text">
          <h3>i design interfaces for agent apps, then build them in react.</h3>
          <p>
            i run ignura, a design studio, and i&rsquo;m building ignaru, a design tool. my open-source components, the
            composer, captain sidebar and transcript, live in uimaxxer.
          </p>
        </div>
      );
    case "numbers":
      return (
        <dl className="df-nums">
          <div>
            <dt>1.5M</dt>
            <dd>people use menufit, where i was product designer</dd>
          </div>
          <div>
            <dt>23.9k</dt>
            <dd>views on my composer post on x</dd>
          </div>
        </dl>
      );
    case "roles":
      return (
        <ol className="df-roles">
          {[
            ["ignura", "founder, a design studio", "2026 to now", "/logos/ignura.png"],
            ["menufit", "product designer", "2026", "/logos/menufit.png"],
            ["okara", "product development intern", "2026", "/logos/okara.png"],
          ].map(([co, role, yr, logo]) => (
            <li key={co}>
              <img src={logo} alt={`${co} logo`} width={36} height={36} />
              <b>{co}</b>
              <span>{role}</span>
              <i>{yr}</i>
            </li>
          ))}
        </ol>
      );
    case "price": {
      const q = f.price!;
      return (
        <div className="df-price">
          <h3>{f.name}</h3>
          <p className="big">
            {q.big} <span>{q.per}</span>
          </p>
          <ul>
            {q.inc.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <a className="df-btn" href={`/cal?plan=${q.plan}`}>
            {q.cta}
          </a>
        </div>
      );
    }
    default:
      return (
        <div className="df-contact">
          <h3>book 15 minutes with me.</h3>
          <p>for a role on your team, or work on your product.</p>
          <a className="df-btn" href={BOOK}>
            book a call
          </a>
        </div>
      );
  }
}

function Inspect({ f, onClose }: { f: NonNullable<Sel>; onClose: () => void }) {
  return (
    <div className="df-insp" key={f.id}>
      <header>
        {f.logo ? <img src={f.logo} alt="" width={16} height={16} /> : null}
        <b>{f.name}</b>
        <button type="button" className="df-x" onClick={onClose} aria-label="deselect">
          ×
        </button>
      </header>
      <p className="df-line">{f.line}</p>
      {f.quote ? (
        <blockquote>
          &ldquo;{f.quote.text}&rdquo;
          <cite>{f.quote.by}</cite>
        </blockquote>
      ) : null}
      {f.facts?.length ? (
        <>
          <p className="df-h">details</p>
          <dl className="df-facts">
            {f.facts.map((x) => (
              <div key={x.k}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      <p className="df-h">frame</p>
      <dl className="df-facts">
        <div>
          <dt>w</dt>
          <dd>{f.w}</dd>
        </div>
        <div>
          <dt>h</dt>
          <dd>{f.h}</dd>
        </div>
        <div>
          <dt>shows</dt>
          <dd>{f.live ? "the live page" : f.kind === "video" ? "a recording" : f.kind === "image" ? "a capture" : "type"}</dd>
        </div>
      </dl>
      {f.links?.length ? (
        <>
          <p className="df-h">links</p>
          <ul className="df-links">
            {f.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

function Idle() {
  return (
    <div className="df-insp df-idle">
      <header>
        <b>jawad jalal</b>
      </header>
      <p className="df-line">design engineer in london. i design interfaces for agent apps, then build them in react.</p>
      <p className="df-h">this file</p>
      <dl className="df-facts">
        {SECTIONS.map((s) => (
          <div key={s.id}>
            <dt>{s.name}</dt>
            <dd>{s.frames.length} frames</dd>
          </div>
        ))}
      </dl>
      <p className="df-hint">click any frame to inspect it. sites open live.</p>
      <a className="df-btn" href={BOOK}>
        book a call
      </a>
    </div>
  );
}
