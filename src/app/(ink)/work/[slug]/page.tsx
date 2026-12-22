import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoopVideo } from "@/components/ds/LoopVideo";
import { Footer } from "@/components/jj/Shell";
import { JsonLd, abs, caseWork, meta } from "@/lib/seo";
import { REAL, nextOf, projectBySlug, type Block, type Media } from "@/content/work";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const sentence = (s: string) => s.replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase());

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => REAL.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  return meta({ title: p.name, description: `${p.lines.join(" ")} ${p.disciplines.join(", ")} by jawad jalal, ${p.year}.`, path: "/work/" + p.slug, type: "article" });
}

/** A picture, or its loop, never wider than the file's own pixels. */
function Pic({ m, first, half }: { m: Media; first?: boolean; half?: boolean }) {
  return (
    <figure style={{ aspectRatio: `${m.w} / ${m.h}`, maxWidth: m.w, flexGrow: m.w / m.h, flexBasis: 0 }}>
      {m.loop ? (
        <LoopVideo src={m.loop} poster={m.src} label={m.alt} />
      ) : (
        <Image src={m.src} width={m.w} height={m.h} alt={m.alt} priority={first} quality={86} sizes={half ? "(min-width: 860px) 50vw, 100vw" : "(min-width: 1340px) 1240px, 100vw"} />
      )}
    </figure>
  );
}

/** Pictures in rows: one across, or a few side by side at one height. */
const rows = (b: Block): Media[][] => {
  if (b.kind === "pair") return [b.media];
  if (b.kind !== "grid") return [[b.media]];
  const n = b.media.length % 3 === 0 ? 3 : 2;
  return Array.from({ length: Math.ceil(b.media.length / n) }, (_, i) => b.media.slice(i * n, i * n + n));
};

export default async function Case({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const next = nextOf(p);
  const crumbs = [{ "@type": "ListItem", position: 1, name: "work", item: abs("/work") }, { "@type": "ListItem", position: 2, name: p.name, item: abs("/work/" + p.slug) }];
  return (
    <>
      <main className="case">
        <JsonLd data={[caseWork(p), { "@type": "BreadcrumbList", itemListElement: crumbs }]} />
        <header>
          <h1>{cap(p.name)}</h1>
          <div>
            <p>{p.lines.map(sentence).join(" ")}</p>
            <p className="dim">
              {sentence(p.disciplines.join(", "))}, {p.year}.
              {p.spec ? " Independent work, not commissioned by or affiliated with the brands shown." : ""}
            </p>
            {p.link ? (
              <a className="btn sec" href={p.link.href} target={p.link.href.startsWith("/") ? undefined : "_blank"} rel="noopener">{p.link.label}</a>
            ) : null}
          </div>
        </header>
        <div className="pics">
          <Pic m={p.lead ?? p.cover} first />
          {p.blocks.flatMap(rows).map((r, i) => (
            <div key={i} className="prow">{r.map((m) => <Pic key={m.src} m={m} half={r.length > 1} />)}</div>
          ))}
        </div>
        <nav className="next" aria-label="More work">
          <Link href="/work" className="btn sec">All work</Link>
          <Link href={"/work/" + next.slug} className="btn pri">Next: {cap(next.name)}</Link>
        </nav>
      </main>
      <Footer />
    </>
  );
}
