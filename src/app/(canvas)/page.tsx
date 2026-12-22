import type { Metadata } from "next";
import { getBooking } from "@/components/felt/booking";
import { Ask } from "@/components/jj/Ask";
import { Ring } from "@/components/jj/Ring";
import { Shell } from "@/components/jj/Shell";
import { Story } from "@/components/jj/Story";
import { Tea } from "@/components/jj/Tea";
import { RING } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Jawad Jalal, founder of hypJam";
const DESCRIPTION = "Are you ambitious? Tell Jawad Jalal what you're building and where it's stuck, and book 15 minutes. He designs and builds things in London, hypJam among them.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

// the next free slot comes from his calendar, read again every half hour
export const revalidate = 1800;

export default async function Home() {
  const [slot] = (await getBooking()).slots;
  return (
    <Shell cta="again">
      <section className="hero">
        <h1>Are you ambitious?</h1>
        <p className="lede">I&apos;m Jawad. I design and build things in London, and I want to talk to people who are going for it.</p>
        <Ask src="hero" free={slot ? `${slot.day}, ${slot.time}` : undefined} />
        <Ring pieces={RING} />
      </section>
      <Story />
      <Tea />
    </Shell>
  );
}
