import type { Metadata } from "next";
import { Room } from "@/components/room/Room";

export const metadata: Metadata = {
  title: { absolute: "Jawad Jalal, design engineer" },
  description: "I'm 15. I design interfaces for agent apps, then build them in React: composer, uimaxxer, Captain sidebar, transcript. Before that, MenuFit and Okara.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main>
      <Room />
    </main>
  );
}
