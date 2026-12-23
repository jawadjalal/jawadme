"use client";

import { useMemo, useRef, useState } from "react";
import { Glyph } from "../art";
import { FILES, FOLDERS, fileById, type File, type Folder } from "../content";
import { Logo } from "../Logo";
import { open } from "../store";
import type { AppProps } from "../Desktop";
import { Bar, Row, Seg, Side, Tool } from "./ui";

type Place = Folder | "all";
type Mode = "icons" | "list" | "gallery";
const NAME = (p: Place) => (p === "all" ? "Everything" : FOLDERS.find((f) => f.id === p)!.name);

/** What a client component is told about a file it draws on. */
export const Thumb = ({ f, big }: { f: File; big?: boolean }) => <img src={big ? f.src : f.sm} alt={f.alt} width={f.w} height={f.h} loading="lazy" draggable={false} />;

export function Finder({ win, phone }: AppProps) {
  const start = (win.arg as Place) || "all";
  const [road, setRoad] = useState<Place[]>([start]), [at, setAt] = useState(0), [mode, setMode] = useState<Mode>("icons"), [q, setQ] = useState(""), [sel, setSel] = useState<string | null>(null), [look, setLook] = useState(false);
  const asked = useRef(win.ask), grid = useRef<HTMLDivElement>(null);
  const go = (p: Place) => { if (p === road[at]) return; setRoad([...road.slice(0, at + 1), p]); setAt(at + 1); setSel(null); setQ(""); };
  if (asked.current !== win.ask) { asked.current = win.ask; if (win.arg) go(win.arg as Place); }

  const here = road[at];
  const files = useMemo(() => FILES.filter((f) => (here === "all" || f.folder === here) && `${f.name} ${f.line} ${f.alt}`.toLowerCase().includes(q.toLowerCase().trim())), [here, q]);
  const f = fileById(sel ?? undefined) ?? (mode === "gallery" ? files[0] : undefined);
  const show = (x: File) => open("preview", x.id, x.name);
  const step = (d: number) => {
    const i = files.findIndex((x) => x.id === f?.id), n = files[Math.max(0, Math.min(files.length - 1, i + d))];
    if (n) { setSel(n.id); grid.current?.querySelector(`[data-id="${n.id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  };
  const keys = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const cols = mode === "icons" ? Math.max(1, Math.round((grid.current?.clientWidth ?? 600) / 164)) : 1;
    const to: Record<string, () => void> = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), ArrowDown: () => step(cols), ArrowUp: () => step(-cols), " ": () => f && setLook(!look), Enter: () => f && show(f) };
    if (to[e.key]) { e.preventDefault(); to[e.key](); }
    if (e.key === "Escape" && look) { e.stopPropagation(); setLook(false); }
  };
  const pick = (x: File) => ({ "data-id": x.id, "aria-pressed": f?.id === x.id, onClick: () => { setSel(x.id); if (phone || mode === "icons") show(x); }, onDoubleClick: () => { if (mode !== "icons") show(x); } });
  return (
    <div className="app finder" data-keys tabIndex={-1} onKeyDown={keys}>
      <Side label="Places">
        <h3>Jawad’s work</h3>
        <Row on={here === "all"} go={() => go("all")}><Glyph n="grid" />Everything</Row>
        {FOLDERS.map((x) => <Row key={x.id} on={here === x.id} go={() => go(x.id)}>{x.id === "hypjam" || x.id === "ignaru" ? <Logo id={x.id} s={17} /> : <Glyph n="folder" />}{x.name}</Row>)}
        <h3>Elsewhere</h3>
        <Row on={false} go={() => open("notes", "hello")}><Glyph n="doc" />About me</Row>
        <Row on={false} go={() => open("trash")}><Glyph n="bin" />Trash</Row>
      </Side>
      <div className="col">
        <Bar title={NAME(here)} lights={false} right={<>
          <Seg label="View as" value={mode} set={setMode} items={[{ id: "icons", label: "Icons", name: <Glyph n="grid" /> }, { id: "list", label: "List", name: <Glyph n="list" /> }, { id: "gallery", label: "Gallery", name: <Glyph n="gallery" /> }]} />
          <label className="find"><Glyph n="search" s={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label={`Search ${NAME(here)}`} /></label>
        </>}>
          <Tool n="back" label="Back" off={at === 0} go={() => { setAt(at - 1); setSel(null); }} />
          <Tool n="fwd" label="Forward" off={at === road.length - 1} go={() => { setAt(at + 1); setSel(null); }} />
        </Bar>
        {mode === "gallery" && f ? (
          <button className="stage" onDoubleClick={() => show(f)} onClick={() => phone && show(f)} aria-label={`Open ${f.name}`}><Thumb f={f} big /></button>
        ) : null}
        <div className={`files as-${mode}`} ref={grid}>
          {mode === "list" ? <div className="lh"><span>Name</span><span>What it is</span><span>Size</span></div> : null}
          {files.map((x) =>
            mode === "list" ? (
              <button key={x.id} className="lr" {...pick(x)}><span><Thumb f={x} />{x.name}</span><span>{x.line}</span><span>{x.w} × {x.h}</span></button>
            ) : (
              <button key={x.id} className="fi" {...pick(x)}><span className="ph"><Thumb f={x} /></span>{mode === "icons" ? <span className="nm">{x.name}</span> : null}</button>
            ),
          )}
          {!files.length ? <p className="empty">Nothing called that in here.</p> : null}
        </div>
        <footer className="foot">{f ? <>{f.logo ? <Logo id={f.logo} s={17} /> : null}<b>{f.name}</b><span>{f.line}</span><button className="u" onClick={() => show(f)}>Open</button></> : <span>{files.length} {files.length === 1 ? "picture" : "pictures"}</span>}</footer>
      </div>
      {look && f ? <button className="quick" aria-label="Close quick look" onClick={() => setLook(false)}><Thumb f={f} big /></button> : null}
    </div>
  );
}
