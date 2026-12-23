import { JsonLd, PERSON_ID, abs } from "@/lib/seo";
import { FILM } from "@/os/film";
import { PAGES } from "@/os/pages";
import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/film");
export const revalidate = 1800;

const LD = {
  "@type": "VideoObject",
  name: PAGES["/film"].title,
  description: PAGES["/film"].line,
  thumbnailUrl: abs(FILM.poster),
  contentUrl: abs(FILM.src),
  uploadDate: "2026-12-23",
  duration: `PT${FILM.seconds}S`,
  author: { "@id": PERSON_ID },
};

export default function Film() {
  return (
    <>
      <JsonLd data={LD} />
      <Screen path="/film" />
    </>
  );
}
