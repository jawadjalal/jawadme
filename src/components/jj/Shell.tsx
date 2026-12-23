// The page frame of the jawad jalal pages: the floating bar, and the black footer with a pigeon on its edge.

import Link from "next/link";
import "@/styles/jj.css";
import { Book } from "./Book";
import { Clock } from "./Clock";
import { Nav } from "./Nav";
import { Pigeon } from "./Pigeon";
import { hand, inter } from "./font";

const LINKS = [
  ["X", "https://x.com/jawadjalal"],
  ["GitHub", "https://github.com/jawadjalal"],
  ["LinkedIn", "https://www.linkedin.com/in/jawad-jalal-designs"],
  ["Email", "mailto:hijawadjalal@gmail.com"],
] as const;

export const jjClass = `jj ${inter.variable} ${hand.variable}`;

/** `cta`: false for a page that is itself the ask, "again" for the home page, which has asked once already. */
export function Footer({ cta = true }: { cta?: boolean | "again" }) {
  return (
    <footer className="foot">
      <Pigeon />
      {cta ? (
        <div className="cta">
          <h2>{cta === "again" ? "Go on, then." : "Are you ambitious?"}</h2>
          <p className="sub">Tell me what you&apos;re building and where it&apos;s stuck. 15 minutes, on video.</p>
          <div className="row">
            <Book src="footer" className="btn pri" />
            <Link href="/ambitious" className="btn sec">Why I ask</Link>
          </div>
        </div>
      ) : null}
      <div className="bar">
        <span><Clock /></span>
        <nav aria-label="Elsewhere">
          {LINKS.map(([l, h]) => (
            <a key={l} href={h} {...(h.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l}</a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export function Shell({ children, cta }: { children: React.ReactNode; cta?: boolean | "again" }) {
  return (
    <div className={jjClass}>
      <Nav />
      <main>{children}</main>
      <Footer cta={cta} />
    </div>
  );
}
