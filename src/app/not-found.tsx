import type { Metadata } from "next";
import { Os } from "@/os/Os";

export const metadata: Metadata = { title: "not found", robots: { index: false } };

export default function NotFound() {
  return <Os boot={{ app: "alert", arg: "lost" }} />;
}
