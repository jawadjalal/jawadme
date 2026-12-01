import type { Metadata } from "next";
import { Room } from "@/components/room/Room";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";

const TITLE = "Jawad Jalal, design engineer";
const DESCRIPTION =
  "I'm 15. I design interfaces for agent apps, then build them in React: composer, uimaxxer, Captain sidebar, transcript. Before that, MenuFit and Okara.";

// The card itself is opengraph-image.jpg and twitter-image.jpg next to this file.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

export default function Home() {
  return (
    <main>
      <Room />
    </main>
  );
}
