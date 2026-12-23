"use client";

// A viewport that shades in pen strokes: the light falls on the model as it would in Blender, and each darker tone gets
// another direction of hatching, held still on the page while the model turns under it.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { AppProps } from "../Desktop";
import { scale } from "../store";
import { Bar } from "./ui";

type Name = "Cube" | "Sword" | "Mug";
const NAMES: Name[] = ["Cube", "Sword", "Mug"];

const VERT = `varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FRAG = `
varying vec3 vN; uniform vec3 ink, paper; uniform float px;
float lines(vec2 p, float a, float gap, float w){ vec2 d = vec2(cos(a), sin(a)); float s = dot(p, vec2(-d.y, d.x)) + sin(dot(p, d) * .035) * 1.3; float f = abs(fract(s / gap) - .5) * gap; return w < .12 ? 0. : 1. - smoothstep(w * .5 - .1, w * .5 + .9, gap * .5 - f); }
void main(){
  vec3 n = normalize(vN); vec2 p = gl_FragCoord.xy / px;
  float l = dot(n, normalize(vec3(-.55, .8, .5))) * .5 + .5; l = l * .92 + .08 * n.z;
  float k = 0.;
  k = max(k, lines(p, .785, 7., 1.05 * (1. - smoothstep(.755, .79, l))));
  k = max(k, lines(p, -.785, 7., 1.15 * (1. - smoothstep(.42, .54, l))));
  k = max(k, lines(p, .1, 5., 1.2 * (1. - smoothstep(.16, .27, l))));
  gl_FragColor = vec4(mix(paper, ink, k), 1.);
}`;
const HULL = `uniform float t; void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); c.xy += normalize(n.xy + 1e-5) * t * c.w; gl_Position = c; }`;

function model(n: Name): THREE.BufferGeometry[] {
  if (n === "Cube") return [new THREE.BoxGeometry(1.7, 1.7, 1.7)];
  if (n === "Mug") {
    const p = [[0, -0.95], [0.66, -0.95], [0.78, -0.86], [0.82, 0.9], [0.77, 0.95], [0.72, 0.9], [0.68, -0.72], [0, -0.78]].map(([x, y]) => new THREE.Vector2(x, y));
    const h = new THREE.TorusGeometry(0.46, 0.115, 14, 40, Math.PI); h.rotateZ(-Math.PI / 2); h.translate(0.76, 0.02, 0);
    return [new THREE.LatheGeometry(p, 56), h];
  }
  const s = new THREE.Shape(); s.moveTo(-0.17, 0); s.lineTo(-0.15, 2.0); s.lineTo(0, 2.42); s.lineTo(0.15, 2.0); s.lineTo(0.17, 0); s.closePath();
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.1, bevelSegments: 1 }); blade.translate(0, -0.62, -0.01);
  const guard = new THREE.CapsuleGeometry(0.1, 0.95, 6, 14); guard.rotateZ(Math.PI / 2); guard.translate(0, -0.72, 0);
  const grip = new THREE.CylinderGeometry(0.095, 0.115, 0.68, 14); grip.translate(0, -1.12, 0);
  const wraps = Array.from({ length: 4 }, (_, i) => { const r = new THREE.TorusGeometry(0.108, 0.028, 8, 20); r.rotateX(Math.PI / 2 + 0.2); r.translate(0, -0.9 - i * 0.145, 0); return r; });
  const pom = new THREE.SphereGeometry(0.17, 20, 14); pom.translate(0, -1.58, 0);
  return [blade, guard, grip, ...wraps, pom];
}

export default function Blender(_: AppProps) {
  const box = useRef<HTMLDivElement>(null), show = useRef<(n: Name | null) => void>(() => {});
  const [name, setName] = useState<Name | null>("Cube"), [gone, setGone] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => {
    const el = box.current!;
    let r: THREE.WebGLRenderer;
    try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setBad(true); return; }
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100), g = new THREE.Group();
    el.append(r.domElement);
    const css = () => { const c = getComputedStyle(el); return [new THREE.Color(c.getPropertyValue("--ink")), new THREE.Color(c.getPropertyValue("--paper"))]; };
    const flat = (hex: THREE.Color) => { hex.convertLinearToSRGB(); return hex; };
    const [ink, paper] = css().map(flat);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ink: { value: ink }, paper: { value: paper }, px: { value: 1 } }, side: THREE.DoubleSide });
    const hull = new THREE.ShaderMaterial({ vertexShader: HULL, fragmentShader: "uniform vec3 ink; void main(){ gl_FragColor = vec4(ink, 1.); }", uniforms: { ink: { value: ink }, t: { value: 0.006 } }, side: THREE.BackSide });
    const edge = new THREE.ShaderMaterial({ vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z -= .0006 * gl_Position.w; }", fragmentShader: "uniform vec3 ink; void main(){ gl_FragColor = vec4(ink, 1.); }", uniforms: { ink: { value: ink } } });
    const floor = new THREE.GridHelper(14, 14); floor.position.y = -1.75;
    floor.material = (new THREE.ShaderMaterial({ transparent: true, vertexShader: "varying vec2 q; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); q = position.xz; gl_Position = projectionMatrix * v; }", fragmentShader: "varying vec2 q; uniform vec3 ink; void main(){ gl_FragColor = vec4(ink, .55 * (1. - smoothstep(1.5, 6.5, length(q)))); }", uniforms: { ink: { value: ink } } }) as unknown) as THREE.LineBasicMaterial;
    scene.add(g, floor);
    let rx = 0.42, ry = 0.62, vx = 0, vy = 0.0045, far = 8, held = false, raf = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clear = () => { g.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); g.clear(); };
    show.current = (n) => {
      clear();
      if (n) for (const geo of model(n)) {
        g.add(new THREE.Mesh(geo, hull), new THREE.Mesh(geo, mat), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 38), edge));
      }
      g.rotation.set(0, 0, n === "Sword" ? -0.5 : 0);
    };
    show.current("Cube");
    const size = () => { const w = el.clientWidth, h = el.clientHeight, p = Math.min(devicePixelRatio * scale(), 2); r.setPixelRatio(p); r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); mat.uniforms.px.value = p; };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    // it only turns while it is the one in front. Behind another window it holds still and costs nothing.
    let light = "";
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const win = el.closest(".win"), now = document.documentElement.dataset.light ?? "";
      if (win && !held && !win.hasAttribute("data-front") && now === light) return;
      light = now;
      if (!held) { ry += vy; rx += vx; vx *= 0.94; vy += ((still ? 0 : 0.0045) - vy) * 0.04; }
      rx = Math.max(-0.35, Math.min(1.35, rx));
      const [a, b] = css().map(flat); ink.copy(a); paper.copy(b);
      cam.position.set(Math.sin(ry) * Math.cos(rx) * far, Math.sin(rx) * far, Math.cos(ry) * Math.cos(rx) * far); cam.lookAt(0, -0.05, 0);
      r.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    const down = (e: PointerEvent) => {
      held = true; let x = e.clientX, y = e.clientY;
      const go = (m: PointerEvent) => { vy = -(m.clientX - x) * 0.008; vx = (m.clientY - y) * 0.008; ry += vy; rx += vx; x = m.clientX; y = m.clientY; };
      const up = () => { held = false; removeEventListener("pointermove", go); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
      addEventListener("pointermove", go); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); far = Math.max(5, Math.min(16, far * Math.exp(e.deltaY * 0.0015))); };
    el.addEventListener("pointerdown", down); el.addEventListener("wheel", wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); clear(); r.dispose(); r.domElement.remove(); el.removeEventListener("pointerdown", down); el.removeEventListener("wheel", wheel); };
  }, []);
  const pick = (n: Name) => { setName(n); show.current(n); };
  const del = () => { setName(null); setGone(true); show.current(null); };
  return (
    <div className="col blender" data-keys tabIndex={-1} onKeyDown={(e) => { if (name === "Cube" && /^(x|delete|backspace)$/i.test(e.key)) del(); }}>
      <Bar title="Blender" />
      <div className="view" ref={box} tabIndex={0} aria-label={`${name ?? "Nothing"}, in ink. Drag to turn it.`}>
        {bad ? <p className="empty">Your browser can’t do 3D, so picture a cube.</p> : null}
        {!name ? <p className="said">Everyone deletes the cube.</p> : null}
      </div>
      <footer className="cap">
        <div className="seg" role="radiogroup" aria-label="Model">{NAMES.map((n) => <button key={n} role="radio" aria-checked={name === n} onClick={() => { if (n === "Cube") setGone(false); pick(n); }}>{n}</button>)}</div>
        <span className="sp" />
        <button className="btn" disabled={name !== "Cube" || gone} onClick={del}>Delete the cube</button>
      </footer>
    </div>
  );
}
