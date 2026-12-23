"use client";

import type { ReactNode } from "react";
import { Glyph, type GlyphName } from "../art";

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

export function Side({ label, children }: { label: string; children: ReactNode }) {
  return <nav className="side" data-drag aria-label={label}>{children}</nav>;
}
export const Row = ({ on, go, children }: { on: boolean; go: () => void; children: ReactNode }) => (
  <button className="row" aria-current={on || undefined} onClick={go}>{children}</button>
);
