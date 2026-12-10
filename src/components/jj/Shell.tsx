// The page frame of the jawad jalal pages: wordmark, tag nav, page rules, the dark footer and the call modals.

import Link from "next/link";
import "@/styles/jj.css";
import { Globe } from "./Globe";
import { Modals } from "./Modals";
import { Nav } from "./Nav";
import { Open } from "./Open";
import { inter } from "./font";

const LINKS = [
  ["X", "https://x.com/jawadjalal"],
  ["GitHub", "https://github.com/jawadjalal"],
  ["LinkedIn", "https://www.linkedin.com/in/jawad-jalal-designs"],
  ["Email", "mailto:hijawadjalal@gmail.com"],
] as const;

export function Footer() {
  return (
    <footer className="foot">
      <h2>Building something ambitious?</h2>
      <p className="sub">15 minutes, on video.</p>
      <div className="row">
        <Open kind="yc" className="btn sec dk">Are you a YC founder?</Open>
        <Open kind="book" className="btn pri">Book a call</Open>
      </div>
      <Globe />
      <div className="bar">
        <span>© 2026 Jawad Jalal · London</span>
        <nav aria-label="Elsewhere">
          {LINKS.map(([l, h]) => (
            <a key={l} href={h} {...(h.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l}</a>
          ))}
        </nav>
      </div>
      <div className="big" aria-hidden="true">jawad jalal</div>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={"jj " + inter.variable}>
      <span className="rule l" aria-hidden="true" />
      <span className="rule r" aria-hidden="true" />
      <Link href="/" className="wm-top" aria-label="jawad jalal, home">
        jawad jalal<i />
      </Link>
      <Nav />
      <main>{children}</main>
      <Footer />
      <Modals />
    </div>
  );
}
