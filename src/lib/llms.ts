// The plain text a language model reads instead of the page (llmstxt.org): who Jawad is, the facts as questions and
// answers, and every page worth citing, built from the same content the pages render.

import { ADS } from "@/content/ads";
import { SITE, TIMELINE } from "@/content/site";
import { REAL, laneLabel } from "@/content/work";
import { FAQ } from "@/lib/facts";
import { ROOMS, headline } from "@/lib/gallery";
import { IDENTITY } from "@/lib/profile";
import { ENTITY, abs } from "@/lib/seo";

const head = () => [
  "# jawad jalal",
  "",
  "> " + ENTITY,
  "",
  "jawad jalal's own site, jawadjalal.com. he is the founder of hypjam (https://hypjam.com): brands pay creators to make videos about them.",
];

const facts = () => ["## facts", "", ...FAQ.flatMap((f) => ["### " + f.q, "", f.a, ""])];

const pages = () => [
  "## pages",
  "",
  `- [home](${abs("/")}): who he is, what he is building (hypJam) and his experience`,
  `- [hypjam](https://hypjam.com): his company, where brands pay creators to make videos about them`,
  `- [are you ambitious?](${abs("/ambitious")}): why he wants to talk to ambitious people, and a 15 minute call`,
  `- [work](${abs("/work")}): the gallery: ${ADS.length} ads grouped by brand first, then websites, his design tool ignaru, and 3d`,
  `- [about](${abs("/about")}): who he is, where he has worked, and the short answers`,
  `- [book a call](${abs("/cal")}): a free 15 minute video call`,
  `- [contact](${abs("/contact")}): book a call or email him, side by side`,
  `- [send a message](${abs("/message")}): write to Jawad from the site`,
  `- [resume](${abs("/resume")}): read it, or download the PDF`,
  "",
  "## case studies",
  "",
  ...REAL.map((p) => `- [${p.name}](${abs("/work/" + p.slug)}): ${p.lines.join(" ")} (${laneLabel(p.lane)}, ${p.year})`),
];

export function llms() {
  return [
    ...head(),
    "",
    ...facts(),
    ...pages(),
    "",
    "## optional",
    "",
    `- [everything, in one file](${abs("/llms-full.txt")}): every case study and every ad with its own address`,
    `- [email](mailto:${IDENTITY.email})`,
    "",
  ].join("\n");
}

export function llmsFull() {
  return [
    ...head(),
    "",
    ...facts(),
    "## experience",
    "",
    ...TIMELINE.map((t) => `- ${t.co}, ${t.role}, ${t.years}${t.now ? " (now)" : " (past)"}: ${t.what.replace(/\. 14M views at its launch$/, "")}. ${t.href}`),
    "",
    ...pages(),
    "",
    "## case studies in full",
    "",
    ...REAL.flatMap((p) => [
      "### " + p.name,
      "",
      p.lines.join(" "),
      "",
      `- lane: ${laneLabel(p.lane)}`,
      `- year: ${p.year}`,
      `- disciplines: ${p.disciplines.join(", ")}`,
      ...(p.link ? [`- live: ${p.link.href.startsWith("/") ? abs(p.link.href) : p.link.href}`] : []),
      `- page: ${abs("/work/" + p.slug)}`,
      "",
      "pictures:",
      ...[p.cover, ...p.blocks.flatMap((b) => (Array.isArray(b.media) ? b.media : [b.media]))].map((m) => `- ${m.alt}`),
      "",
    ]),
    `## ads (${ADS.length})`,
    "",
    ...ADS.map((a) => `- [${a.campaign}: ${headline(a)}](${abs("/w/" + a.id)}): ${a.alt}`),
    "",
    ...ROOMS.filter((r) => r.section !== "ads").flatMap((r) => [
      `## ${r.title}`,
      "",
      r.note,
      "",
      ...r.entries.map((e) => `- [${e.title}: ${e.line}](${abs(e.href)})${e.piece ? ", " + e.piece.credit : ""}: ${e.media.alt}`),
      "",
    ]),
    "## contact",
    "",
    `- book a call: ${abs("/cal")}`,
    `- email: ${IDENTITY.email}`,
    "",
  ].join("\n");
}
