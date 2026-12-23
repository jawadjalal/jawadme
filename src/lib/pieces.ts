// Every piece that has its own address at /w/<id>: the gallery's pieces first, in the order /work hangs them, then every older permalink from the previous wall, whose files are unchanged,
// as pieces on their own.

import { FEED, type Picture } from "@/content/feed";
import sizes from "@/content/feed-sizes.json";
import { GALLERY, type Piece } from "@/lib/gallery";
import { FILES, FOLDERS } from "@/os/content";

export type { Piece };

/** The piece's own line: its alt text up to the picture's description. */
const lineOf = (alt: string) => alt.split(". ").slice(0, -1).join(". ") || alt.replace(/\.$/, "");

const OLD: Piece[] = FEED.filter((e): e is Picture => "file" in e && !("embed" in e)).map((p) => ({
  id: p.file,
  src: `/work/2026-11/${p.file}.webp`,
  sm: `/work/2026-11/${p.file}-sm.webp`,
  w: p.w,
  h: p.h,
  alt: p.alt,
  line: lineOf(p.alt),
  group: p.brand,
  credit: "designed by jawad jalal",
  kind: "ad design",
  spec: Boolean(p.unsolicited),
  slides: p.slides?.map((f) => {
    const [w, h] = (sizes as Record<string, number[]>)[f];
    return { src: `/work/2026-11/${f}.webp`, w, h };
  }),
  video: p.video && `/work/2026-11/${p.video}`,
}));

export const CURATED = GALLERY;
const WALL: Piece[] = [...GALLERY, ...OLD.filter((o) => !GALLERY.some((c) => c.id === o.id))];
/** Everything else in the desktop's folders, so every picture that opens there has an address that works. */
const DESK: Piece[] = FILES.filter((f) => !WALL.some((p) => p.id === f.id)).map((f) => ({
  id: f.id, src: f.src, sm: f.sm, w: f.w, h: f.h, alt: f.alt, line: f.line.replace(/\.$/, ""), group: f.name, credit: "designed by jawad jalal", kind: FOLDERS.find((x) => x.id === f.folder)!.name.toLowerCase(), spec: f.folder === "posters" || f.folder === "branding",
}));
export const PIECES: Piece[] = [...WALL, ...DESK];
export const pieceById = (id: string) => PIECES.find((p) => p.id === id);
