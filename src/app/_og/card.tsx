import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

// The share card (1200x630), in the home page's look: the dark ground, light ink, the work as the picture with a
// figma selection box round it, his memoji and name at the foot. Squeezed to a palette png well under 300 KB.

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dir = path.join(process.cwd(), "src/app/_og");
const GROUND = "#0a0a0b";
const INK = "#ededef";
const INK3 = "#8b8b92";
const SEL = "#4a8dff";

async function pic(src: string, w: number, h: number) {
  const img = sharp(path.join(process.cwd(), "public", src));
  const { width = 1, height = 1 } = await img.metadata();
  const buf = await img
    .flatten({ background: GROUND })
    .resize(w, h, { fit: "cover", position: width / height > w / h + 0.3 ? "left" : "attention" })
    .jpeg({ quality: 88 })
    .toBuffer();
  return "data:image/jpeg;base64," + buf.toString("base64");
}

type Card = {
  title: string;
  line: string;
  bar: string[];
  /** one picture beside the words, at this width */
  side?: { src: string; w: number };
  /** a run of pictures across the top */
  strip?: string[];
  face?: boolean;
};

const handle = (pos: Record<string, number>) => (
  <div style={{ position: "absolute", width: 10, height: 10, background: "#fff", border: `2px solid ${SEL}`, ...pos }} />
);

export async function card({ title, line, bar, side, strip }: Card) {
  const [font, me] = await Promise.all([
    readFile(path.join(dir, "Geist-Bold.ttf")),
    sharp(path.join(process.cwd(), "public/design/jawad-memoji.webp")).resize(88, 88, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(),
  ]);
  const PAD = 48;
  const sideW = side ? Math.min(side.w, 600) : 0;
  const sideH = size.height - PAD * 2;
  const stripH = 300;
  const [sidePic, stripPics] = await Promise.all([
    side ? pic(side.src, sideW, sideH) : null,
    strip ? Promise.all(strip.map((s) => pic(s, Math.round((size.width - PAD * 2 - (strip.length - 1) * 12) / strip.length), stripH))) : null,
  ]);
  const textW = size.width - PAD * 2 - (side ? sideW + 48 : 0);
  const big = title.length > 16 ? 68 : title.length > 11 ? 80 : 92;
  const picBox = (src: string, w: number, h: number, tag?: string) => (
    <div style={{ position: "relative", display: "flex", width: w, height: h }}>
      <img src={src} width={w} height={h} alt="" />
      <div style={{ position: "absolute", left: -2, top: -2, width: w + 4, height: h + 4, border: `2px solid ${SEL}`, display: "flex" }} />
      {handle({ left: -6, top: -6 })}
      {handle({ left: w - 4, top: -6 })}
      {handle({ left: -6, top: h - 4 })}
      {handle({ left: w - 4, top: h - 4 })}
      {tag ? (
        <div style={{ position: "absolute", left: 0, top: -30, fontSize: 18, color: SEL, display: "flex" }}>{tag}</div>
      ) : null}
    </div>
  );

  const png = await new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: GROUND, color: INK, fontFamily: "Geist", padding: PAD }}>
        {stripPics ? (
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            {stripPics.map((s, i) =>
              i === 0 ? (
                <div key={i} style={{ display: "flex" }}>
                  {picBox(s, Math.round((size.width - PAD * 2 - (stripPics.length - 1) * 12) / stripPics.length), stripH)}
                </div>
              ) : (
                <img key={i} src={s} width={Math.round((size.width - PAD * 2 - (stripPics.length - 1) * 12) / stripPics.length)} height={stripH} alt="" />
              ),
            )}
          </div>
        ) : null}
        <div style={{ flexGrow: 1, display: "flex", gap: 48 }}>
          <div style={{ width: textW, display: "flex", flexDirection: "column", justifyContent: "space-between", paddingTop: strip ? 28 : 8 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", fontSize: big, lineHeight: 0.98, letterSpacing: -big * 0.04, maxWidth: textW }}>{title}</div>
              <div style={{ display: "flex", fontSize: 28, lineHeight: 1.25, letterSpacing: -0.5, maxWidth: textW, color: INK3 }}>{line}</div>
            </div>
            {strip ? null : (
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <img src={"data:image/png;base64," + me.toString("base64")} width={56} height={56} alt="" />
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 24, color: INK }}>jawad jalal</span>
                  <span style={{ fontSize: 18, color: INK3 }}>{bar.slice(1).join(", ")}</span>
                </div>
              </div>
            )}
          </div>
          {sidePic ? <div style={{ display: "flex", marginLeft: "auto" }}>{picBox(sidePic, sideW, sideH)}</div> : null}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Geist", data: font, weight: 700, style: "normal" }] },
  ).arrayBuffer();
  const out = await sharp(Buffer.from(png)).png({ palette: true, quality: 90, effort: 8 }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "content-type": contentType, "cache-control": "public, max-age=31536000, immutable" } });
}
