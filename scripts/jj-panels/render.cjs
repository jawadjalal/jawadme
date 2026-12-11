// Renders the home carousel's panels from panels.html: landscape 1120x630 at 1600x900, portrait 600x760 at 900x1140.
// Run on a machine with Playwright: NODE_PATH=<playwright node_modules> node scripts/jj-panels/render.cjs
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  for (const [sel, dsf] of [[".p.d", 1600 / 1120], [".p.m", 1.5]]) {
    const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: dsf });
    await p.goto("file://" + path.join(__dirname, "panels.html"));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    for (const el of await p.$$(sel)) {
      const id = await el.getAttribute("id");
      await el.screenshot({ path: path.join(__dirname, "../../public/jj/panels/" + id + ".jpg"), type: "jpeg", quality: 82 });
    }
  }
  await b.close();
})();
