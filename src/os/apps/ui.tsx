"use client";

import type { ReactNode } from "react";
import { Glyph, type GlyphName } from "../art";
import { fileById } from "../content";
import { open } from "../store";

/** The strip along the top of a window. Hold it anywhere there isn't a control to move the window. */
export const Bar = ({ title, sub, children, lights = true, right }: { title?: ReactNode; sub?: ReactNode; children?: ReactNode; lights?: boolean; right?: ReactNode }) => (
  <header className="tb" data-drag data-lights={lights || undefined}>
    {children}
    {title ? <h2>{title}{sub ? <small>{sub}</small> : null}</h2> : null}
    <span className="sp" />
    {right}
  </header>
);

export const Tool = ({ n, label, on, off, go }: { n: GlyphName; label: string; on?: boolean; off?: boolean; go: () => void }) => (
  <button className="tool" aria-label={label} title={label} aria-pressed={on} disabled={off} onClick={go}><Glyph n={n} s={17} /></button>
);

export function Seg<T extends string>({ items, value, set, label }: { items: { id: T; name: ReactNode; label?: string }[]; value: T; set: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {items.map((i) => <button key={i.id} role="radio" aria-checked={value === i.id} aria-label={i.label} onClick={() => set(i.id)}>{i.name}</button>)}
    </div>
  );
}

/** A few pictures in a row. Each opens in its own window. */
export const Strip = ({ ids, say }: { ids: readonly string[]; say?: string }) => (
  <figure className="strip">
    {say ? <figcaption>{say}</figcaption> : null}
    {ids.map((id) => { const f = fileById(id); return f ? <button key={id} aria-label={`Open ${f.name}`} title={f.name} onClick={() => open("preview", f.id, f.name)}><img src={f.sm} alt={f.alt} width={f.w} height={f.h} loading="lazy" draggable={false} /></button> : null; })}
  </figure>
);

export function Side({ label, children }: { label: string; children: ReactNode }) {
  return <nav className="side" data-drag aria-label={label}>{children}</nav>;
}
/** One choice out of a few, as loose pills that wrap. */
export function Picks<T extends string>({ items, value, set, label }: { items: readonly { id: T; name: string }[]; value: T; set: (v: T) => void; label: string }) {
  return (
    <div className="picks" role="radiogroup" aria-label={label}>
      {items.map((i) => <button type="button" key={i.id} role="radio" aria-checked={value === i.id} onClick={() => set(i.id)}>{i.name}</button>)}
    </div>
  );
}

export const Row = ({ on, go, children }: { on: boolean; go: () => void; children: ReactNode }) => (
  <button className="row" aria-current={on || undefined} onClick={go}>{children}</button>
);
