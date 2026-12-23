import type { Metadata } from "next";
import { meta } from "@/lib/seo";
import { Os } from "@/os/Os";

export const metadata: Metadata = meta({
  title: "book a call",
  description: "Book a free 15 minute video call with Jawad Jalal. Say what you're building and where it's stuck.",
  path: "/contact",
});
export const revalidate = 1800;

export default function Contact() {
  return <Os boot={{ app: "calendar" }} />;
}
