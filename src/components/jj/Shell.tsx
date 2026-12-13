// The page frame of the jawad jalal pages: wordmark, tag nav and the dark footer.

import Link from "next/link";
import "@/styles/jj.css";
import { Globe } from "./Globe";
import { Book } from "./Book";
import { Nav } from "./Nav";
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
      <div className="cta">
        <h2>Building something ambitious?</h2>
        <p className="sub">Tell me on a short video call.</p>
        <div className="row">
          <a href="mailto:hijawadjalal@gmail.com" className="btn sec">Email me</a>
          <Book src="footer" className="btn pri" />
        </div>
      </div>
      <div className="night">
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
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={"jj " + inter.variable}>
      <Link href="/" className="wm-top" aria-label="jawad jalal, home">
        jawad jalal<i />
      </Link>
      <Nav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
