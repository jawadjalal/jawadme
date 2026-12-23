import type { Metadata } from "next";
import { IDENTITY } from "@/lib/profile";
import { X_HANDLE } from "@/lib/seo";
import { Os } from "@/os/Os";

const TITLE = "Are you ambitious? · Jawad Jalal";
const DESCRIPTION = "Tell Jawad Jalal what you're building and where it's stuck. 15 minutes, on video.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/ambitious" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/ambitious", siteName: IDENTITY.properName, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, creator: X_HANDLE },
};

export const revalidate = 1800;

export default function Ambitious() {
  return <Os boot={{ app: "notes", arg: "ambitious" }} />;
}
