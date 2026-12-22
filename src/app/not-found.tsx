import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/jj/Shell";
import "@/styles/ink-pages.css";

export const metadata: Metadata = { title: "page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <Shell cta={false}>
      <section className="lost">
        <img src="/ink/m-pigeon.webp" alt="" width={320} height={320} />
        <h1>This page is gone. I blame the pigeon.</h1>
        <div className="row">
          <Link href="/" className="btn pri">Go home</Link>
          <Link href="/work" className="btn sec">See my work</Link>
        </div>
      </section>
    </Shell>
  );
}
