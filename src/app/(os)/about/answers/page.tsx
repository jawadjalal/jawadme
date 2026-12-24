import { FAQ } from "@/lib/facts";
import { JsonLd } from "@/lib/seo";
import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/about/answers");
export const revalidate = 1800;

const LD = { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };

export default function Answers() {
  return (
    <>
      <JsonLd data={LD} />
      <Screen path="/about/answers" />
    </>
  );
}
