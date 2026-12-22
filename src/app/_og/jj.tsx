// The share card of the jawad jalal pages (1200x630): one line of type and his face coming up from the foot, in ink.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function jjCard(title: string, line: string) {
  const [font, face] = await Promise.all([
    readFile(path.join(process.cwd(), "src/app/_og/HankenGrotesk-Medium.ttf")),
    sharp(path.join(process.cwd(), "public/me/still.webp")).resize(640, 640).png().toBuffer(),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#fff", color: "#121212", fontFamily: "Hanken Grotesk" }}>
        <img src={"data:image/png;base64," + face.toString("base64")} width={640} height={640} alt="" style={{ position: "absolute", right: 24, top: 84 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600, padding: "64px 0 64px 64px" }}>
          <div style={{ display: "flex", fontSize: title.length > 20 ? 88 : 112, lineHeight: 1, letterSpacing: -4 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 32, lineHeight: 1.3, color: "#6b6b6b", letterSpacing: -0.6 }}>{line}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Hanken Grotesk", data: font, weight: 500, style: "normal" }] },
  );
}
