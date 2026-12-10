// The share card of the jawad jalal pages (1200x630): paper ground, his name, one line, the hypJam wordmark.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function jjCard(title: string, line: string) {
  const [font, svg] = await Promise.all([
    readFile(path.join(process.cwd(), "src/app/_og/Geist-Bold.ttf")),
    readFile(path.join(process.cwd(), "public/jj/hypjam.svg"), "utf8"),
  ]);
  const wm = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F5F5F4", color: "#0A0A0B", fontFamily: "Geist", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: title.length > 18 ? 104 : 132, lineHeight: 1, letterSpacing: -5 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 36, color: "#6E7178", letterSpacing: -1 }}>{line}</div>
        </div>
        <img src={wm} width={260} height={Math.round((260 * 228) / 710)} alt="" />
      </div>
    ),
    { ...size, fonts: [{ name: "Geist", data: font, weight: 700, style: "normal" }] },
  );
}
