import type { Metadata } from "next";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { Os } from "@/os/Os";

const TITLE = "Jawad Jalal";
const DESCRIPTION = "Jawad Jalal designs and builds ads, websites, apps and 3D in London. This is the desktop, drawn in ink: open anything, then book 15 minutes.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: IDENTITY.properName, type: "profile" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

// the weather and the free slots are read again every half hour
export const revalidate = 1800;

export default function Home() {
  return <Os boot={{ app: "alert" }} />;
}
