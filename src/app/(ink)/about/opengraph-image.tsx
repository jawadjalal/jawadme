import { card } from "@/app/_og/card";

export { contentType, size } from "@/app/_og/card";
export const alt = "about jawad jalal, a designer and founder in london";

export default function Image() {
  return card({ title: "about jawad", line: "in london, designing and building brands, ads, sites and roblox games.", bar: ["jawad jalal", "designer and founder", "london"], side: { src: "/design/jawad-memoji.webp", w: 500 }, face: true });
}
