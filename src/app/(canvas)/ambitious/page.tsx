import type { Metadata } from "next";
import Link from "next/link";
import { Open } from "@/components/jj/Open";
import { Shell } from "@/components/jj/Shell";
import { AMBITIOUS } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Are you ambitious? · Jawad Jalal";
const DESCRIPTION = AMBITIOUS.body[0];

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/ambitious" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/ambitious", siteName: IDENTITY.properName, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

export default function Ambitious() {
  return (
    <Shell>
      <article className="amb">
        <h1>{AMBITIOUS.title}</h1>
        {AMBITIOUS.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="sig-line">Jawad</p>
        <div className="row">
          <Link href="/" className="btn sec">Back home</Link>
          <Open kind="ambitious" className="btn pri">Book a call</Open>
        </div>
      </article>
      <div className="gap160" />
    </Shell>
  );
}
