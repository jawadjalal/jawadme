import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/jj/Shell";
import "@/styles/ink-pages.css";

export const metadata: Metadata = { title: "page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <Shell cta={false}>
      <section className="lost">
        <img src="/me/bald.webp" alt="Jawad, bald" width={1200} height={1200} />
        <h1>This page is gone. So is my hair.</h1>
        <div className="row">
          <Link href="/" className="btn pri">Get it back</Link>
          <Link href="/work" className="btn sec">See my work</Link>
        </div>
      </section>
    </Shell>
  );
}
