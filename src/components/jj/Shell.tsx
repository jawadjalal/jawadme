// The page frame of the jawad jalal pages: wordmark, tag nav and the dark footer.

import Link from "next/link";
import "@/styles/jj.css";
import { Book } from "./Book";
import { Nav } from "./Nav";
import { inter } from "./font";

const LINKS = [
  ["X", "https://x.com/jawadjalal"],
  ["GitHub", "https://github.com/jawadjalal"],
  ["LinkedIn", "https://www.linkedin.com/in/jawad-jalal-designs"],
  ["Email", "mailto:hijawadjalal@gmail.com"],
] as const;

export function Footer({ cta = true }: { cta?: boolean }) {
  return (
    <footer className="foot">
      {cta ? (
        <div className="cta">
          <h2>Building something ambitious?</h2>
          <p className="sub">15 minutes, on video.</p>
          <div className="row">
            <a href="mailto:hijawadjalal@gmail.com" className="btn sec">Email me</a>
            <Book src="footer" className="btn pri" />
          </div>
        </div>
      ) : null}
      <div className="night">
        <div className="bar">
          <span>© 2026 Jawad Jalal · London</span>
          <nav aria-label="Elsewhere">
            {LINKS.map(([l, h]) => (
              <a key={l} href={h} {...(h.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l}</a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={"jj " + inter.variable}>
      <Nav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
