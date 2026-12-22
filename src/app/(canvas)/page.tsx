import type { Metadata } from "next";
import Link from "next/link";
import year from "@/content/github-contributions.json";
import { Face } from "@/components/jj/Face";
import { Ring } from "@/components/jj/Ring";
import { Shell } from "@/components/jj/Shell";
import { Story } from "@/components/jj/Story";
import { Year } from "@/components/jj/Year";
import { OI, RING } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Jawad Jalal, founder of hypJam";
const DESCRIPTION = "Jawad Jalal designs ads, websites and 3D in London, and he's building hypJam, where brands pay creators to make videos. Please don't touch the hair.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

export default function Home() {
  return (
    <Shell>
      <section className="hero">
        <h1>
          <span>I&apos;m Jawad.</span> <span>Please don&apos;t touch the hair.</span>
        </h1>
        <Face says={OI} />
        <Ring pieces={RING} />
      </section>
      <Story />
      <Year data={year} />
      <p className="more"><Link href="/about" className="btn sec">More about me</Link></p>
    </Shell>
  );
}
