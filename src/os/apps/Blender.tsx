"use client";

// Blender, as far as a website can honestly go: the real layout and keys, and a viewport you can model in.
// Every button on it does something. The scene itself is in blender/engine.ts.

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AppProps } from "../Desktop";
import { scale } from "../store";
import { Bar } from "./ui";
import { COLOURS, engine, type Engine, type Obj, type Tool, type View } from "./blender/engine";
import { MESHES, MINE, type Shape } from "./blender/mesh";

// little line drawings of our own for the buttons, on a 20 by 20 square
const DRAW = {
  select: "M4 3l11 6-5 1.5L8 16z", move: "M10 2v16M2 10h16M10 2L7.5 5M10 2l2.5 3M10 18l-2.5-3M10 18l2.5-3M2 10l3-2.5M2 10l3 2.5M18 10l-3-2.5M18 10l-3 2.5",
  rotate: "M16 10a6 6 0 1 1-2-4.5M14 1.5v4h4", scale: "M4 9v7h7M4 16l7-7M12 4h4v4M16 4l-4 4", cube: "M10 2l7 4v8l-7 4-7-4V6zM3 6l7 4 7-4M10 10v8",
  wire: "M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M3 10h14M10 3c-5 4-5 10 0 14c5-4 5-10 0-14", solid: "M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14", ink: "M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M5 14l9-9M8 16l8-8M4 11l7-7",
  camera: "M3 6h10v8H3zM13 9l4-2.5v7L13 11", light: "M10 6a4 4 0 1 0 0 8a4 4 0 1 0 0-8M10 1v2M10 17v2M1 10h2M17 10h2M3.5 3.5L5 5M15 15l1.5 1.5M16.5 3.5L15 5M5 15l-1.5 1.5",
  eye: "M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5zM10 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4", shut: "M2 8s3 5 8 5 8-5 8-5M5 12l-2 2M15 12l2 2M10 13v3", play: "M6 4l10 6-10 6z", pause: "M6 4v12M14 4v12",
  object: "M5 5h10v10H5zM2 2h4M2 2v4M18 2h-4M18 2v4M2 18h4M2 18v-4M18 18h-4M18 18v-4", material: "M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M10 3v14M10 6h5M10 10h7M10 14h5", render: "M3 7h3l2-2h4l2 2h3v9H3zM10 9a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5",
} as const;
type Glyph = keyof typeof DRAW;
const I = ({ n, s = 16 }: { n: Glyph; s?: number }) => <svg width={s} height={s} viewBox="0 0 20 20" fill={n === "solid" || n === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={DRAW[n]} /></svg>;

type Item = { t: string; k?: string; go?: () => void; off?: boolean } | "-" | { head: string };
const Items = ({ items, done }: { items: Item[]; done: () => void }) => (
  <ul role="menu">{items.map((x, i) => x === "-" ? <li key={i} className="rule" /> : "head" in x ? <li key={i} className="head">{x.head}</li> : <li key={i}><button role="menuitem" disabled={x.off} onClick={() => { done(); x.go?.(); }}><span>{x.t}</span>{x.k ? <kbd>{x.k}</kbd> : null}</button></li>)}</ul>
);
function Menu({ label, items, open, set, children }: { label: string; items: Item[]; open: string | null; set: (m: string | null) => void; children?: ReactNode }) {
  const on = open === label;
  return (
    <span className="bl-menu">
      <button aria-haspopup="menu" aria-expanded={on} onClick={() => set(on ? null : label)} onPointerEnter={(e) => { if (open && !on && e.pointerType === "mouse") set(label); }}>{children ?? label}</button>
      {on ? <Items items={items} done={() => set(null)} /> : null}
    </span>
  );
}

/** A number you drag sideways, or double-click and type, as in Blender. */
function Num({ label, value, unit, step, keep, put }: { label: string; value: number; unit: string; step: number; keep: () => void; put: (v: number) => void }) {
  const [typing, setTyping] = useState(false);
  const drag = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    let x = e.clientX, v = value, moved = false;
    const go = (m: PointerEvent) => { const d = m.clientX - x; if (!moved && Math.abs(d) < 3) return; if (!moved) keep(); moved = true; x = m.clientX; v += d * step; put(v); };
    const up = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const done = (s: string) => { setTyping(false); const v = parseFloat(s); if (Number.isFinite(v) && v !== value) { keep(); put(v); } };
  return (
    <div className="bl-num"><span>{label}</span>
      {typing ? <input autoFocus defaultValue={value} inputMode="decimal" aria-label={label} onFocus={(e) => e.currentTarget.select()} onBlur={(e) => done(e.currentTarget.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") done(e.currentTarget.value); if (e.key === "Escape") setTyping(false); }} />
        : <button title="Drag to change, double-click to type" onPointerDown={drag} onDoubleClick={() => setTyping(true)} onKeyDown={(e) => { if (e.key === "Enter") setTyping(true); }}>{value}{unit}</button>}
    </div>
  );
}

const TOOLS: [Tool & Glyph, string, string][] = [["select", "Select", ""], ["move", "Move", "G"], ["rotate", "Rotate", "R"], ["scale", "Scale", "S"]];
const KEYS: [string, string][] = [["Drag", "Turn the view"], ["Shift drag", "Slide the view"], ["Scroll", "Zoom"], ["G R S", "Move, rotate, scale"], ["X Y Z", "Lock to an axis"], ["Shift A", "Add"], ["Shift D", "Duplicate"], ["X", "Delete"], ["Tab", "Edit mode"], ["Z", "Shading"], ["I", "Keyframe"], ["Space", "Play"], ["1 3 7", "Front, right, top"], ["Ctrl Z", "Undo"], ["F12", "Render"]];

export default function Blender({ phone }: AppProps) {
  const port = useRef<HTMLDivElement>(null), bl = useRef<Engine | null>(null);
  const [v, setV] = useState<View | null>(null), [open, setOpen] = useState<string | null>(null), [shot, setShot] = useState<string | null>(null), [help, setHelp] = useState(false), [bad, setBad] = useState(false);
  const [tab, setTab] = useState<"object" | "material" | "render">("object"), [adding, setAdding] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let e: Engine;
    try {
      e = engine(port.current!, setV, {
        scale, addAt: (x, y) => setAdding({ x, y }), shortcuts: () => setHelp(true),
        render: () => setShot(bl.current!.photo()),
      });
    } catch { setBad(true); return; }
    bl.current = e;
    return () => { e.dispose(); bl.current = null; };
  }, []);
  useEffect(() => {
    if (!open && !adding) return;
    const out = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest(".bl-menu")) { setOpen(null); setAdding(null); } };
    addEventListener("pointerdown", out, true);
    return () => removeEventListener("pointerdown", out, true);
  }, [open, adding]);

  const b = () => bl.current!;
  const o: Obj | undefined = v?.objects.find((x) => x.id === v.active);
  const add = (s: Shape | "Camera" | "Light") => { setAdding(null); b().add(s); port.current?.focus(); };
  const ADD: Item[] = [{ head: "Mesh" }, ...MESHES.map((s) => ({ t: s, go: () => add(s) })), "-", { head: "My own" }, ...MINE.map((s) => ({ t: s, go: () => add(s) })), "-", { t: "Camera", go: () => add("Camera") }, { t: "Light", go: () => add("Light") }];
  const render = () => setShot(b().photo());
  const has = !!o, mesh = o?.kind === "mesh", edit = v?.mode === "edit";

  const workspace = (w: "Layout" | "Modeling" | "Shading") => {
    if (w === "Layout") { b().mode("object"); b().shading("solid"); }
    if (w === "Modeling") { b().shading("solid"); b().mode("edit"); }
    if (w === "Shading") { b().mode("object"); b().shading("ink"); }
  };
  const space = edit ? "Modeling" : v?.shading === "ink" ? "Shading" : "Layout";
  const gone = v && !v.objects.some((x) => x.name === "Cube");

  return (
    <div className="col blender" data-keys tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "INPUT") return;
        if (e.key === "Escape" && (open || adding || shot || help)) { e.preventDefault(); e.stopPropagation(); setOpen(null); setAdding(null); setShot(null); setHelp(false); return; }
        // Tab still walks the buttons: it only switches mode when the viewport has the focus
        if (e.key === "Tab" && e.target !== port.current) return;
        if ((e.key === " " || e.key === "Enter") && (e.target as HTMLElement).tagName === "BUTTON") return;
        if (bl.current?.keys(e.nativeEvent)) { e.preventDefault(); e.stopPropagation(); }
      }}>
      <Bar title="Blender" />
      <nav className="bl-top">
        <Menu label="File" open={open} set={setOpen} items={[{ t: "New", go: () => b().reset() }, "-", { t: "Save a picture", k: "F12", go: render }]} />
        <Menu label="Edit" open={open} set={setOpen} items={[{ t: "Undo", k: "Ctrl Z", go: () => b().undo() }, { t: "Redo", k: "Shift Ctrl Z", go: () => b().redo() }]} />
        <Menu label="Render" open={open} set={setOpen} items={[{ t: "Render image", k: "F12", go: render }, { t: v?.playing ? "Stop animation" : "Play animation", k: "Space", go: () => b().play() }]} />
        <Menu label="Help" open={open} set={setOpen} items={[{ t: "Shortcuts", k: "?", go: () => setHelp(true) }, { t: "Get the real Blender", go: () => window.open("https://www.blender.org/download/", "_blank", "noopener") }]} />
        <span className="bl-spaces" role="tablist" aria-label="Workspace">{(["Layout", "Modeling", "Shading"] as const).map((w) => <button key={w} role="tab" aria-selected={space === w} onClick={() => workspace(w)}>{w}</button>)}</span>
      </nav>

      <div className="bl-main">
        <section className="bl-3d">
          <header className="bl-head">
            <Menu label="mode" open={open} set={setOpen} items={[{ t: "Object Mode", k: "Tab", go: () => b().mode("object") }, { t: "Edit Mode", k: "Tab", go: () => b().mode("edit"), off: !mesh }]}><I n={edit ? "cube" : "object"} />{edit ? "Edit Mode" : "Object Mode"}</Menu>
            {phone ? null : <Menu label="View" open={open} set={setOpen} items={[{ t: "Front", k: "1", go: () => b().look("front") }, { t: "Right", k: "3", go: () => b().look("right") }, { t: "Top", k: "7", go: () => b().look("top") }, "-", { t: "Frame selected", k: ".", go: () => b().frameAll() }]} />}
            {phone ? null : <Menu label="Select" open={open} set={setOpen} items={[{ t: "All vertices", k: "A", go: () => b().all(true), off: !edit }, { t: "None", k: "Alt A", go: () => b().all(false) }]} />}
            <Menu label="Add" open={open} set={setOpen} items={ADD} />
            <Menu label="Object" open={open} set={setOpen} items={[{ t: "Duplicate", k: "Shift D", go: () => b().duplicate(), off: !has }, { t: "Delete", k: "X", go: () => b().remove(), off: !has }, { t: "Insert keyframe", k: "I", go: () => b().key(), off: !has }, "-", { t: "Shade smooth", go: () => b().smooth(true), off: !mesh }, { t: "Shade flat", go: () => b().smooth(false), off: !mesh }]} />
            <span className="sp" />
            <span className="bl-shade" role="radiogroup" aria-label="Viewport shading">{([["wire", "Wireframe"], ["solid", "Solid"], ["ink", "Rendered, in ink"]] as const).map(([s, n]) => <button key={s} role="radio" aria-checked={v?.shading === s} aria-label={n} title={n} onClick={() => b().shading(s)}><I n={s} /></button>)}</span>
          </header>
          <div className="bl-stage">
            <div className="bl-port" ref={port} tabIndex={0} aria-label="3D viewport. Drag to turn it." />
            <div className="bl-tools" role="toolbar" aria-label="Tools">
              {TOOLS.map(([t, n, k]) => <button key={t} aria-pressed={v?.tool === t} aria-label={n} title={k ? `${n} (${k})` : n} onClick={() => b().tool(t)}><I n={t} s={20} /></button>)}
              <button aria-label="Add a cube" title="Add a cube" onClick={() => add("Cube")}><I n="cube" s={20} /></button>
            </div>
            <p className="bl-where" data-ink={v?.shading === "ink" || undefined}>{v?.shading === "ink" ? "Rendered" : "User Perspective"}<br />({v?.frame ?? 1}) Collection{o ? `, ${o.name}` : ""}</p>
            {bad ? <p className="bl-said">Your browser can’t do 3D, so picture a cube.</p> : gone ? <p className="bl-said">Everyone deletes the cube.</p> : null}
            {phone && has ? <button className="bl-bin bl-btn" onClick={() => b().remove()}>Delete {o!.name}</button> : null}
            {v?.op ? <p className="bl-op" aria-live="polite" data-ink={v.shading === "ink" || undefined}>{v.op}</p> : null}
            {adding ? <div className="bl-menu bl-add" style={{ left: Math.max(48, Math.min(adding.x, (port.current?.clientWidth ?? 400) - 190)) }}><Items items={ADD} done={() => setAdding(null)} /></div> : null}
          </div>
        </section>

        <aside className="bl-side">
          <div className="bl-outline">
            <p>Scene Collection</p>
            <ul>{v?.objects.map((x) => (
              <li key={x.id} data-on={x.id === v.active || undefined} data-hidden={x.hidden || undefined}>
                <button className="nm" onClick={() => b().select(x.id)}><I n={x.kind === "camera" ? "camera" : x.kind === "light" ? "light" : "cube"} s={14} /><span>{x.name}</span></button>
                <button aria-label={x.hidden ? `Show ${x.name}` : `Hide ${x.name}`} onClick={() => b().hide(x.id)}><I n={x.hidden ? "shut" : "eye"} s={14} /></button>
              </li>
            ))}</ul>
          </div>
          <div className="bl-props">
            <div className="bl-tabs" role="tablist" aria-label="Properties">{([["render", "Render"], ["object", "Object"], ["material", "Material"]] as const).map(([t, n]) => <button key={t} role="tab" aria-selected={tab === t} aria-label={n} title={n} onClick={() => setTab(t)}><I n={t} s={15} /></button>)}</div>
            <div className="bl-panel">
              {tab === "render" ? <><h3>Render</h3><p>The camera’s view, drawn in pen strokes.</p><button className="bl-btn" onClick={render}>Render image</button></>
                : !o ? <p>Nothing selected.</p>
                : tab === "material" ? (o.kind === "mesh" ? <><h3>{o.name}</h3><div className="bl-swatches" role="radiogroup" aria-label="Colour">{COLOURS.map((c, i) => <button key={c} role="radio" aria-checked={o.colour === c} aria-label={["Grey", "Paper", "Clay", "Blue", "Green", "Gold"][i]} style={{ background: c }} onClick={() => b().colour(c)} />)}</div><label className="bl-check"><input type="checkbox" checked={o.smooth} onChange={(e) => b().smooth(e.target.checked)} />Shade smooth</label></> : <p>Only a mesh has a material.</p>)
                : <><h3>{o.name}</h3>{([["loc", "Location", " m", 0.02], ["rot", "Rotation", "°", 0.8], ["scale", "Scale", "", 0.01]] as const).map(([k, n, u, step]) => <fieldset key={k}><legend>{n}</legend>{[0, 1, 2].map((i) => <Num key={`${o.id}${i}`} label={"XYZ"[i]} value={o[k][i]} unit={u} step={step} keep={() => b().keep()} put={(val) => b().set(k, i, val, false)} />)}</fieldset>)}</>}
            </div>
          </div>
        </aside>
      </div>

      <div className="bl-time">
        <button aria-label={v?.playing ? "Pause" : "Play"} onClick={() => b().play()}><I n={v?.playing ? "pause" : "play"} s={13} /></button>
        <div className="bl-ruler" role="slider" aria-label="Frame" aria-valuemin={1} aria-valuemax={250} aria-valuenow={v?.frame ?? 1} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); b().frame((v?.frame ?? 1) + (e.key === "ArrowRight" ? 1 : -1)); } }}
          onPointerDown={(e) => {
            const el = e.currentTarget, to = (x: number) => { const r = el.getBoundingClientRect(); b().frame(1 + ((x - r.left) / r.width) * 249); };
            to(e.clientX);
            const go = (m: PointerEvent) => to(m.clientX), up = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
            addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
          }}>
          {[50, 100, 150, 200].map((f) => <span key={f} style={{ left: `${((f - 1) / 249) * 100}%` }}>{f}</span>)}
          {Object.keys(o?.keys ?? {}).map((f) => <i key={f} style={{ left: `${((+f - 1) / 249) * 100}%` }} />)}
          <b style={{ left: `${(((v?.frame ?? 1) - 1) / 249) * 100}%` }}>{v?.frame ?? 1}</b>
        </div>
        <button className="bl-btn" onClick={() => b().key()} disabled={!has} title="Insert keyframe (I)">Keyframe</button>
      </div>
      <footer className="bl-status"><span>{v?.vert ? "Press G to move the vertex" : edit ? "Click a vertex, then press G" : phone ? "Drag to turn, pinch to zoom" : "Drag to turn, scroll to zoom. G moves, R rotates, S scales"}</span><span>Verts {v?.verts ?? 0}<b />Tris {v?.tris ?? 0}</span></footer>

      {shot ? (
        <div className="bl-over" role="dialog" aria-label="Blender render">
          <img src={shot} alt="The scene from the camera, drawn in ink" />
          <p><a className="bl-btn" href={shot} download="render.png">Save image</a><button className="bl-btn" autoFocus onClick={() => setShot(null)}>Close</button></p>
        </div>
      ) : null}
      {help ? (
        <div className="bl-over" role="dialog" aria-label="Shortcuts">
          <dl>{KEYS.map(([k, what]) => <div key={k}><dt>{k}</dt><dd>{what}</dd></div>)}</dl>
          <p><button className="bl-btn" autoFocus onClick={() => setHelp(false)}>Close</button></p>
        </div>
      ) : null}
    </div>
  );
}
