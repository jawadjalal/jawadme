// The share pictures are photographs of the real thing. Run the site, then: node art/og.cjs http://localhost:3000
const { chromium } = require("playwright");
const PAGES = { "": "/", about: "/about", work: "/work", contact: "/contact", ambitious: "/ambitious" };
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.entries(PAGES).map(async ([dir, path]) => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.addInitScript(() => localStorage.setItem("jawados", JSON.stringify({ theme: "day", dock: 50 })));
    await p.goto(process.argv[2] + path);
    await p.waitForFunction(() => document.documentElement.dataset.booted && document.querySelector(".os[data-ready]"));
    // a time that is free today would be wrong tomorrow
    await p.addStyleTag({ content: ".alert small, .ask .dim { visibility: hidden }" });
    await p.waitForTimeout(6500);
    for (const n of ["opengraph-image", "twitter-image"]) await p.screenshot({ path: `${__dirname}/../src/app/(os)/${dir ? dir + "/" : ""}${n}.jpg`, type: "jpeg", quality: 84 });
  }));
  await b.close();
})();
