import type { Metadata } from "next";
import { CalInline } from "@/components/ds/CalInline";
import { IDENTITY } from "@/lib/profile";
import { meta } from "@/lib/seo";
import "./cal.css";

// The booking page, in the home page's look: his memoji, one line, and Cal's own calendar on the same dark ground,
// with nothing round it to fight it. /call redirects here. The booking target is CAL_LINK in components/cal.

export const metadata: Metadata = meta({
  title: "book a call",
  description: "book a free 15 minute video call with jawad jalal.",
  path: "/cal",
});

export default function Cal() {
  return (
    <main className="cl">
      <a className="cl-brand" href="/" aria-label="jawad jalal, home">
        jawad jalal <span>/ call</span>
      </a>
      <div className="cl-body">
        <header className="cl-head">
          <img src="/design/jawad-memoji.webp" alt="" width={64} height={64} />
          <div>
            <h1>book 15 minutes.</h1>
            <p>on video, free.</p>
          </div>
        </header>
        <CalInline email={IDENTITY.email} theme="dark" />
        <p className="cl-foot">
          or email <a href={`mailto:${IDENTITY.email}`}>{IDENTITY.email}</a>
        </p>
      </div>
    </main>
  );
}
