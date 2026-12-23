// The share pictures: the real site, on a laptop, on a desk. Run the site, then: node art/og/og.cjs http://localhost:3000
// This photographs each page at the shape of the laptop's screen, and place.py lays it into the photo of the desk.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const { mkdtempSync } = require("fs");
// the calendar would be out of date by tomorrow, so /contact shows the question that leads to it
const PAGES = { "": "/", about: "/about", work: "/work", contact: "/", ambitious: "/ambitious" };
(async () => {
  const b = await chromium.launch(), tmp = mkdtempSync(`${require("os").tmpdir()}/og-`), jobs = [];
  await Promise.all(Object.entries(PAGES).map(async ([dir, path]) => {
    const p = await b.newPage({ viewport: { width: 1120, height: 660 }, deviceScaleFactor: 2 });
    await p.addInitScript(() => localStorage.setItem("jawados", JSON.stringify({ theme: "day", dock: 50 })));
    await p.goto(process.argv[2] + path);
    await p.waitForFunction(() => document.documentElement.dataset.booted && document.querySelector(".os[data-ready]"));
    // a time that is free today would be wrong tomorrow, and the pigeon never stands in the same place
    await p.addStyleTag({ content: ".alert small, .ask .dim, .bird, .extras .when { visibility: hidden }" });
    await p.waitForTimeout(8500);
    await p.screenshot({ path: `${tmp}/${dir || "home"}.png` });
    jobs.push(`${tmp}/${dir || "home"}.png`, `${__dirname}/../../src/app/(os)/${dir}`);
  }));
  await b.close();
  execFileSync("python3", [`${__dirname}/place.py`, ...jobs], { stdio: "inherit" });
})();
