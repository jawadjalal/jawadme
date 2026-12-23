import type { Metadata } from "next";
import { ADS, CAMPAIGNS } from "@/content/ads";
import { REAL } from "@/content/work";
import { GALLERY } from "@/lib/gallery";
import { JsonLd, PERSON_ID, abs, caseWork, meta, pieceWork } from "@/lib/seo";
import { Os } from "@/os/Os";

export const metadata: Metadata = meta({
  title: "work",
  description: `work by jawad jalal: ${ADS.length} ads (${CAMPAIGNS.slice(0, 4).join(", ")} and more), websites, ignaru, 3d and roblox.`,
  path: "/work",
});

const LD = {
  "@type": "CollectionPage",
  "@id": abs("/work") + "#gallery",
  url: abs("/work"),
  name: "work by jawad jalal",
  author: { "@id": PERSON_ID },
  hasPart: [...GALLERY.filter((p) => p.credit.includes("jawad jalal")).map(pieceWork), ...REAL.map(caseWork)],
};

export const revalidate = 1800;

export default function Work() {
  return (
    <>
      <JsonLd data={LD} />
      <Os boot={{ app: "photos" }} />
    </>
  );
}
