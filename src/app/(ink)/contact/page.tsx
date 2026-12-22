import type { Metadata } from "next";
import { Book } from "@/components/jj/Book";
import { Footer } from "@/components/jj/Shell";
import { MailLink } from "@/components/MailLink";
import { IDENTITY } from "@/lib/profile";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "contact",
  description: "book a free 15 minute video call with jawad jalal, or email him. two ways in, both one click.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="fill">
      <main className="amb hello">
        <img src="/ink/wave.webp" alt="" width={256} height={256} />
        <h1>Say hi.</h1>
        <p>15 minutes on video, or write to me at {IDENTITY.email}.</p>
        <div className="row">
          <Book src="contact" className="btn pri" />
          <MailLink src="contact" className="btn sec">Email me</MailLink>
        </div>
      </main>
      <Footer cta={false} />
    </div>
  );
}
