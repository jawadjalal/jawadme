// The share pictures: the real site, on a laptop, on a desk. Run the site, then: node art/og/og.cjs http://localhost:3000
// This photographs each page at the shape of the laptop's screen, and place.py lays it into the photo of the desk.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const { mkdtempSync } = require("fs");
// the calendar would be out of date by tomorrow, so /contact shows the question that leads to it
const PAGES = { "": "/", about: "/about", work: "/work", contact: "/", ambitious: "/ambitious" };
// pages that share one picture per address, in public/og (src/os/pages.ts and the blog say which)
const SLUGS = ["i-redrew-macos-in-ink", "how-i-got-into-okara", "i-dont-use-figma", "why-i-started-ignura"];
const ONE = { film: "/film", websites: "/websites", uses: "/uses", blog: "/blog", experience: "/about/experience", call: "/about/call", answers: "/about/answers", ...Object.fromEntries(SLUGS.map((s) => [`blog-${s}`, `/blog/${s}`])) };
(async () => {
  const b = await chromium.launch(), tmp = mkdtempSync(`${require("os").tmpdir()}/og-`), jobs = [];
  const all = [...Object.entries(PAGES).map(([dir, path]) => [dir || "home", path, `${__dirname}/../../src/app/(os)/${dir}`]),
    ...Object.entries(ONE).map(([name, path]) => [name, path, `${__dirname}/../../public/og/${name}.jpg`])];
  // a few at a time, so that each has finished drawing when its picture is taken
  for (let i = 0; i < all.length; i += 4) await Promise.all(all.slice(i, i + 4).map(async ([name, path, to]) => {
    const p = await b.newPage({ viewport: { width: 1120, height: 660 }, deviceScaleFactor: 2 });
    await p.addInitScript(() => localStorage.setItem("jawados", JSON.stringify({ theme: "day", dock: 50 })));
    await p.goto(process.argv[2] + path);
    await p.waitForFunction(() => document.documentElement.dataset.booted && document.querySelector(".os[data-ready]"));
    // a time that is free today would be wrong tomorrow, and the pigeon never stands in the same place
    await p.addStyleTag({ content: ".alert small, .ask .dim, .bird, .extras .when { visibility: hidden }" });
    await p.waitForTimeout(8500);
    await p.screenshot({ path: `${tmp}/${name}.png` });
    jobs.push(`${tmp}/${name}.png`, to);
    await p.close();
  }));
  await b.close();
  execFileSync("python3", [`${__dirname}/place.py`, ...jobs], { stdio: "inherit" });
})();
