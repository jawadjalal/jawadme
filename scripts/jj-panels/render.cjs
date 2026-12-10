// Renders the home carousel's graphic panels (1120x630 JPEGs) from panels.html. Run on a machine with Playwright:
// NODE_PATH=<playwright node_modules> node scripts/jj-panels/render.cjs
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  await p.goto("file://" + path.join(__dirname, "panels.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  for (const el of await p.$$(".p")) {
    const id = await el.getAttribute("id");
    await el.screenshot({ path: path.join(__dirname, "../../public/jj/panels/" + id + ".jpg"), type: "jpeg", quality: 88 });
  }
  await b.close();
})();
