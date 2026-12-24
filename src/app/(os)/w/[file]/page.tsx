import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PIECES, pieceById } from "@/lib/pieces";
import { JsonLd, meta, pieceWork } from "@/lib/seo";
import { Os } from "@/os/Os";

// One piece at its own address: the desktop with that picture open in Preview.

type Props = { params: Promise<{ file: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PIECES.map((p) => ({ file: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = pieceById((await params).file);
  if (!p) return {};
  return meta({ title: `${p.line}, ${p.group}`, description: `${p.alt} ${p.group}, ${p.credit}.`, path: "/w/" + p.id, type: "article" });
}

export const revalidate = 1800;

export default async function PiecePage({ params }: Props) {
  const p = pieceById((await params).file);
  if (!p) notFound();
  return (
    <>
      {p.credit.includes("jawad jalal") ? <JsonLd data={pieceWork(p)} /> : null}
      <h1 className="sr">{p.group}: {p.line}</h1>
      <Os boot={{ app: "preview", arg: p.id, pic: { name: p.group, line: p.line, alt: p.alt, src: p.src, w: p.w, h: p.h } }} />
    </>
  );
}
