import type { Metadata } from "next";
import { Home } from "@/components/v4/Home";

const TITLE = "jawad jalal: i design things, build them, and get them seen";
const DESCRIPTION =
  "i'm jawad, fifteen, in london. soft trash, the composer, ambitious, menufit: design first, with the growth to get it seen. tell me what you're making, or what you're hiring for.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
  twitter: { title: TITLE, description: DESCRIPTION, images: ["/twitter-image"] },
};

export default function Page() {
  return <Home />;
}
