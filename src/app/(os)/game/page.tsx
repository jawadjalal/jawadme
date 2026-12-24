import { JsonLd, PERSON_ID, abs } from "@/lib/seo";
import { GAME } from "@/os/game";
import { PAGES } from "@/os/pages";
import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/game");
export const revalidate = 1800;

const LD = {
  "@type": "VideoGame",
  name: GAME.name,
  description: PAGES["/game"].line,
  url: abs(GAME.play),
  image: abs("/og/game.jpg"),
  gamePlatform: "Web browser",
  author: { "@id": PERSON_ID },
};

export default function Game() {
  return (
    <>
      <JsonLd data={LD} />
      <Screen path="/game" />
    </>
  );
}
