import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Keys } from "@/components/jj/Keys";
import { Footer } from "@/components/jj/Shell";
import { caseOf, type Piece } from "@/lib/gallery";
import { CURATED, PIECES, pieceById } from "@/lib/pieces";
import { JsonLd, meta, pieceWork } from "@/lib/seo";

// One piece at its own address. The gallery's pieces step through in the order /work hangs them; the older permalinks
// open as pieces on their own.

type Props = { params: Promise<{ file: string }> };

/** What the picture shows: its alt text after its own line. */
const said = (c: Piece) => (c.alt.startsWith(c.line + ". ") ? c.alt.slice(c.line.length + 2) : c.alt);

export const dynamicParams = false;
export const generateStaticParams = () => PIECES.map((p) => ({ file: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = pieceById((await params).file);
  if (!p) return {};
  return meta({ title: `${p.line}, ${p.group}`, description: `${p.alt} ${p.group}, ${p.credit}.`, path: "/w/" + p.id, type: "article" });
}

const cap = (t: string) => t.replace(/(^|\s)\w/g, (c) => c.toUpperCase());
const sentence = (t: string) => t.replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase());

export default async function PiecePage({ params }: Props) {
  const { file } = await params;
  const p = pieceById(file);
  if (!p) notFound();
  const i = CURATED.findIndex((c) => c.id === file), n = CURATED.length;
  const more = i < 0 ? [] : CURATED.filter((c) => c.group === p.group && c.id !== p.id).slice(0, 6);
  const cs = caseOf(p.group);
  const [prev, next] = i < 0 ? [] : [CURATED[(i - 1 + n) % n], CURATED[(i + 1) % n]].map((c) => "/w/" + c.id);
  return (
    <>
      <main className="piece">
        {p.credit.includes("jawad jalal") ? <JsonLd data={pieceWork(p)} /> : null}
        <figure style={{ "--ar": p.w / p.h, "--pw": p.w + "px" } as React.CSSProperties}>
          <Image src={p.src} width={p.w} height={p.h} alt={p.alt} priority quality={86} sizes="(min-width: 860px) 62vw, 100vw" />
        </figure>
        <div className="info">
          <h1>{sentence(p.line)}</h1>
          <p>{sentence(said(p))}</p>
          <p className="dim">
            {sentence(p.credit.replace("jawad jalal", "Jawad Jalal"))}.{p.spec ? ` Independent work, not commissioned by ${cap(p.group)}.` : ""}
          </p>
          <nav aria-label="Other pieces">
            {prev && next ? (
              <>
                <Link href={prev} className="btn sec" aria-label="Previous piece">Back</Link>
                <Link href={next} className="btn pri" aria-label="Next piece">Next</Link>
              </>
            ) : null}
            <Link href="/work" className="btn sec">All work</Link>
          </nav>
          {more.length ? (
            <div className="also">
              <p className="dim">More {p.kind === "ad design" ? `for ${cap(p.group)}` : `from ${cap(p.group)}`}{cs ? <>, or <Link href={"/work/" + cs.slug}>see them all together</Link></> : null}</p>
              <div>{more.map((c) => <Link key={c.id} href={"/w/" + c.id} aria-label={c.alt}><img src={c.sm} alt="" width={c.w} height={c.h} loading="lazy" /></Link>)}</div>
            </div>
          ) : null}
        </div>
        {prev && next ? <Keys prev={prev} next={next} /> : null}
      </main>
      <Footer />
    </>
  );
}
