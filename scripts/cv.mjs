// Prints src/content/resume.ts to public/jawad-jalal-cv.pdf: one A4 page, black on white.
//
//   npm run cv            (CHROMIUM_PATH=<a Chromium binary> if Playwright's own is missing)

import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { RESUME: R } = await import(pathToFileURL(resolve(root, "src/content/resume.ts")).href);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const font = `@font-face{font-family:Inter;font-weight:300 700;src:url(data:font/woff2;base64,${readFileSync(resolve(root, "src/fonts/Inter-300_700.woff2")).toString("base64")}) format("woff2")}`;
const pairs = (list) => list.map(([k, v]) => `<div class="kv"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("");

const html = `<!doctype html><meta charset="utf-8"><title>${esc(R.name)}, resume</title>
<style>
  ${font}
  @page { size: A4; margin: 12mm 15mm 9mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: 8.8pt/1.45 Inter, sans-serif; color: #111; }
  a { color: inherit; text-decoration: none; }
  header { display: flex; justify-content: space-between; align-items: flex-end; gap: 14pt; padding-bottom: 11pt; border-bottom: 1.4pt solid #111; }
  h1 { font-size: 30pt; font-weight: 700; letter-spacing: -.04em; line-height: 1; }
  header p { margin-top: 5pt; font-size: 10.5pt; }
  .contact { text-align: right; font-size: 8.3pt; line-height: 1.65; }
  .contact a { display: block; }
  .summary { margin: 9pt 0 10pt; font-size: 10pt; line-height: 1.5; }
  h2 { font-size: 11pt; font-weight: 700; letter-spacing: -.02em; margin-bottom: 6pt; }
  .job { display: grid; grid-template-columns: 38mm 1fr; gap: 8pt; padding: 4.5pt 0; border-top: .5pt solid #bbb; break-inside: avoid; }
  .job h3 { font-size: 10pt; font-weight: 700; letter-spacing: -.01em; }
  .job small { display: block; font-size: 7.9pt; color: #555; line-height: 1.4; }
  .job li { list-style: none; } .job li + li { margin-top: 2pt; }
  .foot { display: grid; grid-template-columns: 1fr 1fr; gap: 18pt; margin-top: 6pt; padding-top: 10pt; border-top: 1.4pt solid #111; }
  .kv { display: grid; grid-template-columns: 24mm 1fr; gap: 6pt; margin-bottom: 3pt; font-size: 8.2pt; line-height: 1.4; }
  .kv span { color: #333; }
  .foot h2 + .kv { margin-top: 0; }
  .earlier { margin-top: 8pt; }
</style>
<header>
  <div><h1>${esc(R.name)}</h1><p>${esc(R.title)}</p></div>
  <div class="contact">${R.contact.map(([say, href]) => `<a href="${esc(href)}">${esc(say)}</a>`).join("")}</div>
</header>
<p class="summary">${esc(R.summary)}</p>
<h2>Experience</h2>
${R.jobs.map((j) => `<section class="job"><div><h3>${j.url ? `<a href="https://${esc(j.url)}">${esc(j.co)}</a>` : esc(j.co)}</h3><small>${esc(j.role)}</small><small>${esc(j.when)}</small></div><ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></section>`).join("")}
<div class="foot">
  <div><h2>Things I’ve built</h2>${pairs(R.builds)}</div>
  <div><h2>Skills</h2>${pairs(R.skills)}<h2 class="earlier">Before that</h2>${pairs(R.earlier)}</div>
</div>`;

const exe = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: resolve(root, "public/jawad-jalal-cv.pdf"), format: "A4", printBackground: true });
await browser.close();
