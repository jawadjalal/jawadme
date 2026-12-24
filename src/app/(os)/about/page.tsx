import { JsonLd, PERSON_ID, abs } from "@/lib/seo";
import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/about");
// the weather and the free slots are read again every half hour
export const revalidate = 1800;

const LD = { "@type": "ProfilePage", url: abs("/about"), mainEntity: { "@id": PERSON_ID } };

export default function About() {
  return (
    <>
      <JsonLd data={LD} />
      <Screen path="/about" />
    </>
  );
}
