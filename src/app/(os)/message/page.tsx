import type { Metadata } from "next";
import { meta } from "@/lib/seo";
import { Os } from "@/os/Os";

export const metadata: Metadata = meta({
  title: "send a message",
  description: "Send Jawad Jalal a message. It goes straight to Jawad’s inbox.",
  path: "/message",
});
export const revalidate = 1800;

export default function Message() {
  return <Os boot={{ app: "mail" }} />;
}
