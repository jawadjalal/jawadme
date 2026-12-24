import type { Metadata } from "next";
import { meta } from "@/lib/seo";
import { Os } from "@/os/Os";

export const metadata: Metadata = meta({
  title: "resume",
  description: "Jawad Jalal’s resume: design engineer and founder in London. Read it here or download the PDF.",
  path: "/resume",
});
export const revalidate = 1800;

export default function ResumePage() {
  return <Os boot={{ app: "resume" }} />;
}
