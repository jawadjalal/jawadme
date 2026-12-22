import type { Metadata } from "next";
import { Book } from "@/components/jj/Book";
import { Footer } from "@/components/jj/Shell";
import { MailLink } from "@/components/MailLink";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "contact",
  description: "book a free 15 minute video call with jawad jalal, or email him. two ways in, both one click.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="fill">
      <article className="amb">
        <h1>Building something ambitious?</h1>
        <p>15 minutes, on video. Or write to me.</p>
        <div className="row">
          <Book src="contact" className="btn pri" />
          <MailLink src="contact" className="btn sec">Email me</MailLink>
        </div>
      </article>
      <Footer cta={false} />
    </main>
  );
}
