import type { Metadata } from "next";
import { meta } from "@/lib/seo";
import { Os } from "@/os/Os";

export const metadata: Metadata = meta({
  title: "about",
  description: "Jawad Jalal designs it, then builds it. Ads, websites, apps and 3D, from London.",
  path: "/about",
});
export const revalidate = 1800;

export default function About() {
  return <Os boot={{ app: "notes", arg: "hello" }} />;
}
