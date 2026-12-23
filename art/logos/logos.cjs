// The real logos, as square tiles for the apps on the machine: node art/logos/logos.cjs
// Every file in src/ is the owner's own mark, untouched: from their site, or from simple-icons, @iconify-json/logos and
// @lobehub/icons-static-svg. All this does is centre each one on a plain tile, white unless the owner's own icon is not.
// `ink` paints a mark that comes as one black shape in the colour its owner uses on that ground.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const TILES = {
  // his own, and where he has worked
  hypjam: { bg: "#FF2D35", s: 0.86 }, ignaru: { s: 1.16 }, ignura: { s: 1 }, bevel: { bg: "#0b0b0b", s: 0.74 }, menufit: { s: 0.82 }, okara: { s: 0.62 },
  splittingpoint: { s: 0.94 }, vizzbees: { s: 1 }, basketent: { s: 1 }, coresrent: { bg: "#0B1311", s: 1 }, hyperspell: { s: 0.66 },
  // tools
  claude: { bg: "#D97757", ink: "#FFF9F2", s: 0.66 }, capy: { s: 0.86 }, codex: { s: 1 }, cursor: { bg: "#111", ink: "#fff", s: 0.62 }, openai: { s: 0.64 },
  blender: { s: 0.72 }, adobe: { s: 0.6 }, zbrush: { s: 0.78 }, nextdotjs: { bg: "#000", s: 1 }, react: { bg: "#20232A", s: 0.72 }, supabase: { bg: "#1C1C1C", s: 0.6 }, vercel: { bg: "#000", ink: "#fff", s: 0.54 },
  framer: { bg: "#0055FF", ink: "#fff", s: 0.56 }, figma: { s: 0.62 }, typescript: { bg: "#3178C6", s: 1 }, tailwindcss: { bg: "#0B1120", s: 0.66 },
  // where to find him
  x: { bg: "#000", ink: "#fff", s: 0.52 }, github: { s: 0.7 }, linkedin: { s: 0.7 }, instagram: { bg: "#FF0069", ink: "#fff", s: 0.62 }, youtube: { s: 0.74 }, tiktok: { s: 0.62 },
  // brands in the pictures
  cisco: { ink: "#049FD9", s: 0.74 }, elevenlabs: { s: 0.5 }, linear: { bg: "#5E6AD2", ink: "#fff", s: 0.58 }, nike: { s: 0.8 }, palantir: { s: 0.6 }, perplexity: { ink: "#1FB8CD", s: 0.64 }, spacex: { s: 0.84 }, strava: { bg: "#FC4C02", ink: "#fff", s: 0.6 },
  subaru: { ink: "#013C74", s: 0.78 }, tesla: { ink: "#CC0000", s: 0.64 }, fishaudio: { s: 0.7 }, lovable: { s: 0.62 }, mistral: { s: 0.66 }, midjourney: { s: 0.7 }, mastra: { s: 0.66 }, posthog: { s: 0.72 }, asana: { s: 0.62 }, twilio: { s: 0.68 },
};
const TYPE = { svg: "image/svg+xml", png: "image/png", webp: "image/webp" };
(async () => {
  const src = path.join(__dirname, "src"), out = path.join(__dirname, "../../public/os/logos"), files = fs.readdirSync(src), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 160, height: 160 } });
  for (const [id, { bg = "#fff", s, ink }] of Object.entries(TILES)) {
    const file = files.find((f) => f.slice(0, f.lastIndexOf(".")) === id), url = `data:${TYPE[file.split(".").pop()]};base64,${fs.readFileSync(path.join(src, file)).toString("base64")}`, box = `position:absolute;inset:${(1 - s) * 80}px`;
    await p.setContent(`<body style="margin:0;background:${bg};overflow:hidden">${ink ? `<div style="${box};background:${ink};-webkit-mask:url('${url}') center/contain no-repeat"></div>` : `<img src="${url}" style="${box};width:${s * 160}px;height:${s * 160}px;object-fit:contain">`}`);
    await p.waitForTimeout(60);
    await p.screenshot({ path: path.join(out, `${id}.png`) });
  }
  await b.close();
  execFileSync("python3", ["-c", "import sys,glob,os\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+'/*.png'):\n    Image.open(f).convert('RGB').save(f[:-3]+'webp',quality=90,method=6); os.remove(f)", out]);
})();
