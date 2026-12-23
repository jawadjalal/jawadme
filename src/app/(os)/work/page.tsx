import { REAL } from "@/content/work";
import { GALLERY } from "@/lib/gallery";
import { JsonLd, PERSON_ID, abs, caseWork, pieceWork } from "@/lib/seo";
import { Os } from "@/os/Os";
import { pageMeta } from "@/os/route";

export const metadata = pageMeta("/work");

const LD = {
  "@type": "CollectionPage",
  "@id": abs("/work") + "#gallery",
  url: abs("/work"),
  name: "Work by Jawad Jalal",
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
