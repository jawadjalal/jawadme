import { card } from "@/app/_og/card";
import { ADS } from "@/content/ads";
export { contentType, size } from "@/app/_og/card";

export const alt = "Jawad Jalal. 15, design engineer. Interfaces for agent apps, built in React.";

export default function Image() {
  return card({
    title: "Jawad Jalal",
    line: "I'm 15. I design interfaces for agent apps, then build them in React.",
    bar: ["COMPOSER · UIMAXXER · MENUFIT · OKARA", "LONDON, UK", "JAWADJALAL.COM"],
    side: { src: ADS[0].src, w: 460 },
    face: true,
  });
}
