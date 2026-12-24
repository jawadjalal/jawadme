// The plain text a language model reads instead of the page (llmstxt.org): who Jawad is, the facts as questions and
// answers, and every page worth citing, built from the same content the pages render.

import { ADS } from "@/content/ads";
import { RESUME } from "@/content/resume";
import { REAL, laneLabel } from "@/content/work";
import { FAQ } from "@/lib/facts";
import { ROOMS, headline } from "@/lib/gallery";
import { IDENTITY } from "@/lib/profile";
import { PAGES } from "@/os/pages";
import { ENTITY, abs } from "@/lib/seo";

const head = () => [
  "# Jawad Jalal",
  "",
  "> " + ENTITY,
  "",
  "Jawad Jalal’s own site, jawadjalal.com. It is a sketched Mac, and each page below opens it on something.",
];

const facts = () => ["## Facts", "", ...FAQ.flatMap((f) => ["### " + f.q, "", f.a, ""])];

const pages = () => [
  "## Pages",
  "",
  ...Object.entries(PAGES).map(([path, p]) => `- [${p.title}](${abs(path)}): ${p.line}`),
  "- [Hypjam](https://hypjam.com): Jawad’s company, where brands pay creators to make videos about them",
  "",
  "## Case studies",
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
    `- [Everything, in one file](${abs("/llms-full.txt")}): every case study and every ad with its own address`,
    `- [email](mailto:${IDENTITY.email})`,
    "",
  ].join("\n");
}

export function llmsFull() {
  return [
    ...head(),
    "",
    ...facts(),
    "## Experience",
    "",
    ...RESUME.jobs.map((j) => `- ${j.co}, ${j.role}, ${j.when}${j.url ? ` (${j.url})` : ""}: ${j.points.join(" ")}`),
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
    `- book a call: ${abs("/contact")}\n- send a message: ${abs("/message")}`,
    `- email: ${IDENTITY.email}`,
    "",
  ].join("\n");
}
