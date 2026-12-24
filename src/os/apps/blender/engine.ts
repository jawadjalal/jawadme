// The part of Blender that is not buttons: the scene, the viewport, the mouse and the keys.
// It draws with three.js and tells React what to show through `say`.

import * as THREE from "three";
import { SHAPES, type Mesh, type Shape } from "./mesh";

export type Vec = [number, number, number];
export type Kind = "mesh" | "camera" | "light";
export type Obj = {
  id: number; name: string; kind: Kind; mesh: Mesh | null;
  loc: Vec; rot: Vec; scale: Vec; hidden: boolean; smooth: boolean; colour: string;
  keys: Record<number, [Vec, Vec, Vec]>;
};
export type Mode = "object" | "edit";
export type Tool = "select" | "move" | "rotate" | "scale";
export type Shading = "wire" | "solid" | "ink";
export type View = {
  objects: Obj[]; active: number | null; mode: Mode; tool: Tool; shading: Shading; frame: number; playing: boolean;
  op: string; verts: number; faces: number; tris: number; vert: boolean;
};
type Modal = { kind: "move" | "rotate" | "scale"; axis: 0 | 1 | 2 | null; x: number; y: number; from: Obj; typed: string; drag?: boolean };

export const COLOURS = ["#b4b4b4", "#e8e2d6", "#d96c4f", "#5b8fd9", "#6fae6a", "#e0b23c"];
const ORANGE = 0xff9f2b, AXIS = [0xf6364f, 0x86d000, 0x2f84e3];
const copy = <T,>(o: T): T => JSON.parse(JSON.stringify(o)) as T;
const V = (v: Vec | number[]) => new THREE.Vector3(v[0], v[1], v[2]);
const round = (n: number, p = 1000) => Math.round(n * p) / p;
/** Blender's "XYZ" turns about the world's X, then Y, then Z, which three.js calls ZYX. */
const euler = (r: Vec) => new THREE.Euler(...(r.map(THREE.MathUtils.degToRad) as Vec), "ZYX");

/** Blender's default scene: a cube, a camera and a light. */
function fresh(): Obj[] {
  const base = { hidden: false, smooth: false, colour: COLOURS[0], keys: {}, scale: [1, 1, 1] as Vec };
  return [
    { ...base, id: 1, name: "Camera", kind: "camera", mesh: null, loc: [7.36, -6.93, 4.96], rot: [63.6, 0, 46.7] },
    { ...base, id: 2, name: "Cube", kind: "mesh", mesh: SHAPES.Cube(), loc: [0, 0, 0], rot: [0, 0, 0] },
    { ...base, id: 3, name: "Light", kind: "light", mesh: null, loc: [4.08, 1.01, 5.9], rot: [37.3, 3.16, 106.9] },
  ];
}

/** Faces to triangles: flat unless the object is smooth, and then each corner takes the average of the faces round it. */
function solid(m: Mesh, smooth: boolean) {
  const pos: number[] = [], nor: number[] = [], sum = new Float32Array(m.v.length);
  const at = (i: number) => new THREE.Vector3(m.v[i * 3], m.v[i * 3 + 1], m.v[i * 3 + 2]);
  const normals = m.f.map((f) => {
    const n = new THREE.Vector3();
    for (let i = 0; i < f.length; i++) { const a = at(f[i]), b = at(f[(i + 1) % f.length]); n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); }
    n.normalize();
    for (const k of f) { sum[k * 3] += n.x; sum[k * 3 + 1] += n.y; sum[k * 3 + 2] += n.z; }
    return n;
  });
  m.f.forEach((f, j) => {
    for (let i = 1; i < f.length - 1; i++) for (const k of [f[0], f[i], f[i + 1]]) {
      pos.push(m.v[k * 3], m.v[k * 3 + 1], m.v[k * 3 + 2]);
      if (smooth) { const n = new THREE.Vector3(sum[k * 3], sum[k * 3 + 1], sum[k * 3 + 2]).normalize(); nor.push(n.x, n.y, n.z); } else nor.push(normals[j].x, normals[j].y, normals[j].z);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
function edges(m: Mesh) {
  const seen = new Set<string>(), pos: number[] = [];
  for (const f of m.f) for (let i = 0; i < f.length; i++) {
    const a = f[i], b = f[(i + 1) % f.length], k = a < b ? `${a},${b}` : `${b},${a}`;
    if (seen.has(k)) continue;
    seen.add(k);
    pos.push(m.v[a * 3], m.v[a * 3 + 1], m.v[a * 3 + 2], m.v[b * 3], m.v[b * 3 + 1], m.v[b * 3 + 2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return g;
}
const lines = (pts: number[], colour: number, opacity = 1) => {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: colour, transparent: opacity < 1, opacity }));
};

const VERT = `varying vec3 vN, vV; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 v = modelViewMatrix * vec4(position, 1.); vV = normalize(normalMatrix * normal); gl_Position = projectionMatrix * v; }`;
// Solid mode: the studio light that stays with the viewer.
const SOLID = `varying vec3 vN, vV; uniform vec3 base; void main(){ vec3 n = normalize(vV) * (gl_FrontFacing ? 1. : -1.); float l = .5 + .42 * dot(n, normalize(vec3(-.35, .55, .75))); float s = pow(max(dot(n, normalize(vec3(-.3, .5, .8))), 0.), 24.) * .12; gl_FragColor = vec4(base * (.35 + l * .9) + s, 1.); }`;
// Rendered mode: the same light in pen strokes, which is how everything on this computer is drawn.
const INK = `varying vec3 vN; uniform vec3 base; uniform float px;
float lines(vec2 p, float a, float gap, float w){ vec2 d = vec2(cos(a), sin(a)); float s = dot(p, vec2(-d.y, d.x)) + sin(dot(p, d) * .035) * 1.3; float f = abs(fract(s / gap) - .5) * gap; return w < .12 ? 0. : 1. - smoothstep(w * .5 - .1, w * .5 + .9, gap * .5 - f); }
void main(){
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); vec2 p = gl_FragCoord.xy / px;
  float l = dot(n, normalize(vec3(.55, -.25, .8))) * .5 + .5;
  float k = 0.;
  k = max(k, lines(p, .785, 7., 1.05 * (1. - smoothstep(.755, .82, l))));
  k = max(k, lines(p, -.785, 7., 1.15 * (1. - smoothstep(.42, .56, l))));
  k = max(k, lines(p, .1, 5., 1.2 * (1. - smoothstep(.16, .3, l))));
  vec3 paper = mix(vec3(1.), base, step(.001, abs(base.r - base.b) + abs(base.g - base.b)) * .7);
  gl_FragColor = vec4(mix(paper, vec3(.07), k), 1.);
}`;
const HULL = `uniform float t; void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); c.xy += normalize(n.xy + 1e-5) * t * c.w; gl_Position = c; }`;
const FLAT = `uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.); }`;
/** Shaders write the colour as given, with no conversion. */
const raw = (hex: string | number) => new THREE.Color(hex).convertLinearToSRGB();

export function engine(el: HTMLDivElement, say: (v: View) => void, hooks: { scale: () => number; addAt: (x: number, y: number) => void; render: () => void; shortcuts: () => void }) {
  const gl = new THREE.WebGLRenderer({ antialias: true });
  el.append(gl.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.05, 500), holder = new THREE.Group(), tools = new THREE.Scene();
  cam.up.set(0, 0, 1);
  // the floor grid, fading out, with X in red and Y in green
  const floor = new THREE.Group();
  {
    const pts: number[] = [];
    for (let i = -20; i <= 20; i++) if (i) pts.push(i, -20, 0, i, 20, 0, -20, i, 0, 20, i, 0);
    const grid = lines(pts, 0x6a6a6a);
    grid.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec3 q; void main(){ q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 q; void main(){ gl_FragColor = vec4(vec3(.42), .75 * (1. - smoothstep(5., 20., length(q.xy)))); }" }) as unknown as THREE.LineBasicMaterial;
    floor.add(grid, lines([-20, 0, 0, 20, 0, 0], AXIS[0], 0.85), lines([0, -20, 0, 0, 20, 0], AXIS[1], 0.85));
  }
  // the 3D cursor, where new things appear
  const cursor = new THREE.Group();
  {
    const red: number[] = [], white: number[] = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = ((i + 1) / 16) * Math.PI * 2; (i % 2 ? red : white).push(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, Math.cos(b) * 0.2, Math.sin(b) * 0.2, 0); }
    cursor.add(lines(red, AXIS[0]), lines(white, 0xffffff), lines([0.12, 0, 0, 0.34, 0, 0, -0.12, 0, 0, -0.34, 0, 0, 0, 0.12, 0, 0, 0.34, 0, 0, -0.12, 0, 0, -0.34, 0], 0x111111));
  }
  scene.add(floor, holder, cursor);
  // move arrows
  const gizmo = new THREE.Group();
  AXIS.forEach((c, i) => {
    const m = new THREE.MeshBasicMaterial({ color: c, depthTest: false }), axis = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), m); stem.position.y = 0.5;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 16), m); head.position.y = 1.12;
    const grab = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.1, 6), new THREE.MeshBasicMaterial({ visible: false })); grab.position.y = 0.75;
    axis.add(stem, head, grab); axis.userData.axis = i;
    if (i === 0) axis.rotation.z = -Math.PI / 2;
    if (i === 2) axis.rotation.x = Math.PI / 2;
    gizmo.add(axis);
  });
  tools.add(gizmo);

  let objects = fresh(), active: number | null = 2, mode: Mode = "object", tool: Tool = "select", shading: Shading = "solid";
  let frame = 1, playing = false, modal: Modal | null = null, vert: number[] = [], nextId = 4, op = "", dirty = true, gone = false;
  const past: string[] = [], future: string[] = [];
  const made = new Map<number, { root: THREE.Group; key: string }>();
  const target = new THREE.Vector3(0, 0, 0);
  let yaw = -0.82, pitch = 0.46, far = 11.5;

  const get = () => objects.find((o) => o.id === active) ?? null;
  const snap = () => JSON.stringify({ objects, active, nextId });
  const remember = () => { past.push(snap()); if (past.length > 60) past.shift(); future.length = 0; };
  const load = (s: string) => { const d = JSON.parse(s) as { objects: Obj[]; active: number | null; nextId: number }; objects = d.objects; active = d.active; nextId = d.nextId; vert = []; if (get()?.kind !== "mesh") mode = "object"; change(); };

  const tell = () => {
    const meshes = objects.filter((o) => o.mesh && !o.hidden), o = get(), list = mode === "edit" && o?.mesh ? [o] : meshes;
    say({
      objects: copy(objects), active, mode, tool, shading, frame, playing, op, vert: vert.length > 0,
      verts: list.reduce((n, x) => n + x.mesh!.v.length / 3, 0), faces: list.reduce((n, x) => n + x.mesh!.f.length, 0),
      tris: list.reduce((n, x) => n + x.mesh!.f.reduce((t, f) => t + f.length - 2, 0), 0),
    });
  };
  const change = () => { dirty = true; tell(); };

  function build(o: Obj) {
    const root = new THREE.Group(), on = o.id === active, editing = on && mode === "edit";
    root.userData.id = o.id;
    if (o.mesh) {
      const g = solid(o.mesh, o.smooth);
      const face = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: shading === "ink" ? INK : SOLID, side: THREE.DoubleSide, uniforms: { base: { value: raw(o.colour) }, px: { value: gl.getPixelRatio() } }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
      if (shading === "wire") face.visible = false;
      face.userData.id = o.id;
      root.add(face);
      if (shading === "ink" || (on && !editing && shading !== "wire")) {
        // a shell drawn inside out: the orange rim round what is selected, or the pen outline in a render
        const hull = new THREE.Mesh(solid(o.mesh, true), new THREE.ShaderMaterial({ vertexShader: HULL, fragmentShader: FLAT, side: THREE.BackSide, uniforms: { c: { value: raw(on && shading !== "ink" ? ORANGE : 0x111111) }, t: { value: on && shading !== "ink" ? 0.007 : 0.006 } } }));
        hull.renderOrder = -1;
        root.add(hull);
      }
      if (shading === "wire" || editing) root.add(new THREE.LineSegments(edges(o.mesh), new THREE.LineBasicMaterial({ color: editing ? 0x111111 : on ? ORANGE : 0x111111 })));
      if (shading === "wire" && !on) (root.children[root.children.length - 1] as THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>).material.color.set(0x0c0c0c);
      if (editing) {
        const pts = new THREE.BufferGeometry(); pts.setAttribute("position", new THREE.Float32BufferAttribute(o.mesh.v, 3));
        const col: number[] = [], sel = new Set(vert);
        for (let i = 0; i < o.mesh.v.length / 3; i++) col.push(...(sel.has(i) ? [1, 0.62, 0.17] : [0.02, 0.02, 0.02]));
        pts.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        root.add(new THREE.Points(pts, new THREE.PointsMaterial({ size: 5.5 * gl.getPixelRatio(), sizeAttenuation: false, vertexColors: true })));
      }
    } else {
      const c = on ? ORANGE : 0x111111;
      if (o.kind === "camera") {
        const p = [[-0.5, -0.36, -1], [0.5, -0.36, -1], [0.5, 0.36, -1], [-0.5, 0.36, -1]], pts: number[] = [];
        p.forEach((a, i) => pts.push(0, 0, 0, ...a, ...a, ...p[(i + 1) % 4]));
        pts.push(-0.34, 0.42, -1, 0.34, 0.42, -1, 0.34, 0.42, -1, 0, 0.74, -1, 0, 0.74, -1, -0.34, 0.42, -1);
        root.add(lines(pts, c));
      } else {
        const pts: number[] = [];
        for (const r of [0.12, 0.3]) for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, b = ((i + 1) / 20) * Math.PI * 2; pts.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0); }
        const flat = lines(pts, c); flat.userData.face = true;
        root.add(flat, lines([0, 0, 0, 0, 0, -o.loc[2]], c, 0.6));
      }
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
      if (o.kind === "camera") hit.position.z = -0.6;
      hit.userData.id = o.id;
      root.add(hit);
    }
    return root;
  }
  const drop = (g: THREE.Object3D) => g.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((y) => y.dispose()); });

  /** Makes the scene match the objects. Only what changed is built again. */
  function sync() {
    const keep = new Set<number>();
    for (const o of objects) {
      keep.add(o.id);
      const key = JSON.stringify([o.mesh?.v, o.mesh?.f.length, o.smooth, o.colour, o.id === active, o.id === active && mode === "edit" ? vert : 0, o.id === active && mode, shading, o.kind === "light" ? o.loc[2] : 0]);
      let m = made.get(o.id);
      if (!m || m.key !== key) {
        if (m) { holder.remove(m.root); drop(m.root); }
        m = { root: build(o), key }; made.set(o.id, m); holder.add(m.root);
      }
      m.root.position.set(...o.loc);
      m.root.rotation.copy(euler(o.rot));
      m.root.scale.set(...o.scale);
      m.root.visible = !o.hidden;
    }
    for (const [id, m] of made) if (!keep.has(id)) { holder.remove(m.root); drop(m.root); made.delete(id); }
    floor.visible = shading !== "ink";
    scene.background = new THREE.Color(shading === "ink" ? "#ffffff" : "#3d3d3d");
  }

  const place = () => {
    cam.position.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch)).multiplyScalar(far).add(target);
    cam.up.set(0, 0, 1);
    cam.lookAt(target);
    cam.updateMatrixWorld();
  };
  const axes = document.createElement("canvas");
  axes.width = axes.height = 180; axes.className = "bl-axes"; el.append(axes);
  let balls: { x: number; y: number; z: number; i: number; s: number }[] = [];
  function drawAxes() {
    const c = axes.getContext("2d")!, m = cam.matrixWorldInverse.elements;
    c.clearRect(0, 0, 180, 180);
    balls = [0, 1, 2].flatMap((i) => [1, -1].map((s) => ({ i, s, x: 90 + s * m[i * 4] * 64, y: 90 - s * m[i * 4 + 1] * 64, z: s * m[i * 4 + 2] })));
    for (const b of [...balls].sort((a, z) => a.z - z.z)) {
      const hex = `#${AXIS[b.i].toString(16).padStart(6, "0")}`;
      if (b.s > 0) { c.strokeStyle = hex; c.lineWidth = 5; c.beginPath(); c.moveTo(90, 90); c.lineTo(b.x, b.y); c.stroke(); }
      c.beginPath(); c.arc(b.x, b.y, 19, 0, 7); c.fillStyle = b.s > 0 ? hex : `${hex}55`; c.fill();
      if (b.s < 0) { c.strokeStyle = hex; c.lineWidth = 3; c.stroke(); }
      if (b.s > 0) { c.fillStyle = "#111"; c.font = "700 22px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("XYZ"[b.i], b.x, b.y + 1); }
    }
  }
  function draw() {
    sync();
    place();
    for (const m of made.values()) m.root.children.forEach((c) => { if (c.userData.face) c.quaternion.copy(m.root.quaternion).invert().multiply(cam.quaternion); });
    const o = get();
    gizmo.visible = !!o && !o.hidden && tool === "move" && !modal && (mode === "object" || vert.length > 0);
    if (gizmo.visible) { gizmo.position.copy(pivot()); gizmo.scale.setScalar(cam.position.distanceTo(gizmo.position) * 0.13); }
    cursor.visible = shading !== "ink";
    cursor.quaternion.copy(cam.quaternion);
    cursor.scale.setScalar(far * 0.075);
    gl.autoClear = true; gl.render(scene, cam);
    if (gizmo.visible) { gl.autoClear = false; gl.clearDepth(); gl.render(tools, cam); }
    drawAxes();
  }
  let last = 0, raf = 0;
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    if (playing && t - last > 41) { last = t; frame = frame >= 250 ? 1 : frame + 1; pose(); change(); }
    if (dirty) { dirty = false; draw(); }
  };

  /** Where each keyed object is at this frame: straight between its keys. */
  function pose() {
    for (const o of objects) {
      const at = Object.keys(o.keys).map(Number).sort((a, b) => a - b);
      if (!at.length) continue;
      const hi = at.find((f) => f >= frame) ?? at[at.length - 1], lo = [...at].reverse().find((f) => f <= frame) ?? at[0];
      const u = hi === lo ? 0 : (frame - lo) / (hi - lo), e = u * u * (3 - 2 * u);
      const [l, r, s] = [0, 1, 2].map((i) => o.keys[lo][i].map((x, j) => round(x + (o.keys[hi][i][j] - x) * e)) as Vec);
      o.loc = l; o.rot = r; o.scale = s;
    }
  }

  /* ---------------------------------------------------------------- what can be done to the scene */

  function pivot() {
    const o = get()!;
    if (mode === "edit" && o.mesh && vert.length) {
      const p = new THREE.Vector3();
      for (const i of vert) p.add(V(o.mesh.v.slice(i * 3, i * 3 + 3)));
      p.divideScalar(vert.length);
      return p.multiply(V(o.scale)).applyEuler(euler(o.rot)).add(V(o.loc));
    }
    return V(o.loc);
  }
  const name = (base: string) => { let n = base, i = 0; while (objects.some((o) => o.name === n)) n = `${base}.${String(++i).padStart(3, "0")}`; return n; };
  const api = {
    add(shape: Shape | "Camera" | "Light") {
      remember();
      mode = "object";
      const kind: Kind = shape === "Camera" ? "camera" : shape === "Light" ? "light" : "mesh";
      const o: Obj = { id: nextId++, name: name(shape), kind, mesh: kind === "mesh" ? SHAPES[shape as Shape]() : null, loc: kind === "light" ? [0, 0, 3] : [0, 0, 0], rot: shape === "Camera" ? [90, 0, 0] : [0, 0, 0], scale: [1, 1, 1], hidden: false, smooth: false, colour: COLOURS[0], keys: {} };
      objects.push(o); active = o.id; op = `Add ${shape}`; change();
    },
    remove() {
      const o = get();
      if (!o || o.hidden) return;
      remember();
      if (mode === "edit" && o.mesh && vert.length) {
        const sel = new Set(vert), to = new Map<number, number>(), v: number[] = [];
        for (let i = 0; i < o.mesh.v.length / 3; i++) if (!sel.has(i)) { to.set(i, v.length / 3); v.push(...o.mesh.v.slice(i * 3, i * 3 + 3)); }
        o.mesh = { v, f: o.mesh.f.filter((f) => f.every((k) => !sel.has(k))).map((f) => f.map((k) => to.get(k)!)) };
        vert = []; op = "Delete vertices";
      } else {
        objects = objects.filter((x) => x.id !== o.id); active = null; mode = "object"; op = `Deleted ${o.name}`;
      }
      change();
    },
    duplicate() {
      const o = get();
      if (!o) return;
      remember();
      mode = "object";
      const d = { ...copy(o), id: nextId++, name: name(o.name.replace(/\.\d+$/, "")) };
      objects.push(d); active = d.id; op = "Duplicate";
      change();
      api.grab("move", true);
    },
    select(id: number | null) { active = id; vert = []; if (get()?.kind !== "mesh") mode = "object"; change(); },
    hide(id: number) { const o = objects.find((x) => x.id === id); if (!o) return; remember(); o.hidden = !o.hidden; change(); },
    set(key: "loc" | "rot" | "scale", i: number, value: number, keep = true) { const o = get(); if (!o || !Number.isFinite(value)) return; if (keep) remember(); o[key][i] = round(value); change(); },
    keep: () => remember(),
    colour(c: string) { const o = get(); if (!o?.mesh) return; remember(); o.colour = c; change(); },
    smooth(on: boolean) { const o = get(); if (!o?.mesh) return; remember(); o.smooth = on; op = on ? "Shade Smooth" : "Shade Flat"; change(); },
    mode(m: Mode) { if (m === "edit" && get()?.kind !== "mesh") { op = "Select a mesh to edit it"; return tell(); } mode = m; vert = []; change(); },
    tool(t: Tool) { tool = t; change(); },
    shading(s: Shading) { shading = s; change(); },
    all(on: boolean) { const o = get(); if (mode === "edit" && o?.mesh) { vert = on ? Array.from({ length: o.mesh.v.length / 3 }, (_, i) => i) : []; } else if (!on) active = null; change(); },
    undo() { const s = past.pop(); if (!s) return; future.push(snap()); op = "Undo"; load(s); },
    redo() { const s = future.pop(); if (!s) return; past.push(snap()); op = "Redo"; load(s); },
    reset() { remember(); objects = fresh(); active = 2; nextId = 4; mode = "object"; vert = []; playing = false; frame = 1; op = "New file"; yaw = -0.82; pitch = 0.46; far = 11.5; target.set(0, 0, 0); change(); },
    key() { const o = get(); if (!o) return; remember(); o.keys[frame] = [copy(o.loc), copy(o.rot), copy(o.scale)]; op = `Keyframe at ${frame}`; change(); },
    frame(f: number) { frame = Math.max(1, Math.min(250, Math.round(f))); pose(); change(); },
    play(on = !playing) { playing = on; change(); },
    look(view: "front" | "right" | "top" | "back" | "left" | "bottom") {
      [yaw, pitch] = { front: [-Math.PI / 2, 0], back: [Math.PI / 2, 0], right: [0, 0], left: [Math.PI, 0], top: [-Math.PI / 2, 1.5699], bottom: [-Math.PI / 2, -1.5699] }[view];
      change();
    },
    frameAll() { const o = get(); target.copy(o ? pivot() : new THREE.Vector3()); far = 9; change(); },
    zoom(k: number) { far = Math.max(2.5, Math.min(60, far * k)); dirty = true; },
    /** Start moving, turning or sizing what is selected, the way G, R and S do. It follows the mouse until a click. */
    grab(kind: Modal["kind"], quiet = false, axis: Modal["axis"] = null, drag = false) {
      const o = get();
      if (!o || o.hidden) return;
      if (mode === "edit" && !vert.length) { op = "Click a vertex first"; return tell(); }
      if (!quiet) remember();
      modal = { kind, axis, x: mouse.x, y: mouse.y, from: copy(o), typed: "", drag };
      say2();
    },
    /** The picture from the scene's camera, in ink. */
    photo(w = 1600, h = 1000): string {
      const c = objects.find((o) => o.kind === "camera" && !o.hidden);
      const was = { shading, active, mode, size: gl.getSize(new THREE.Vector2()), ratio: gl.getPixelRatio() };
      shading = "ink"; active = null; mode = "object"; gl.setPixelRatio(2); gl.setSize(w / 2, h / 2, false);
      sync();
      const shot = new THREE.PerspectiveCamera(32, w / h, 0.05, 500);
      if (c) { shot.position.set(...c.loc); shot.rotation.copy(euler(c.rot)); } else shot.position.copy(cam.position), shot.quaternion.copy(cam.quaternion);
      for (const o of objects) if (!o.mesh) made.get(o.id)!.root.visible = false;
      cursor.visible = false;
      gl.autoClear = true; gl.render(scene, shot);
      const url = gl.domElement.toDataURL("image/png");
      shading = was.shading; active = was.active; mode = was.mode; gl.setPixelRatio(was.ratio); gl.setSize(was.size.x, was.size.y, false);
      dirty = true;
      return url;
    },
  };

  const say2 = () => {
    if (!modal) return change();
    const what = { move: "Move", rotate: "Rotate", scale: "Scale" }[modal.kind];
    op = `${what}${modal.axis === null ? "" : ` along ${"XYZ"[modal.axis]}`}${modal.typed ? ` ${modal.typed}` : ""}   click to confirm, Esc to cancel${modal.axis === null ? ", X Y Z to lock an axis" : ""}`;
    change();
  };
  /** Where a point in the world lands on the viewport, in the viewport's own pixels. */
  const project = (p: THREE.Vector3) => { const q = p.clone().project(cam); return new THREE.Vector2(((q.x + 1) / 2) * el.clientWidth, ((1 - q.y) / 2) * el.clientHeight); };
  function follow() {
    const o = get();
    if (!modal || !o) return;
    const m = modal, from = m.from, typed = m.typed && m.typed !== "-" ? parseFloat(m.typed) : null;
    Object.assign(o, copy(from));
    place();
    const vertsMode = mode === "edit" && o.mesh;
    const centre = pivot(), c2 = project(centre);
    const perPx = (2 * cam.position.distanceTo(centre) * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / el.clientHeight;
    const move = new THREE.Vector3();
    let angle = 0, size = 1;
    if (m.kind === "move") {
      if (m.axis !== null) {
        const unit = new THREE.Vector3().setComponent(m.axis, 1), screen = project(centre.clone().add(unit)).sub(c2), len = screen.length() || 1;
        move.setComponent(m.axis, typed ?? (((mouse.x - m.x) * screen.x + (mouse.y - m.y) * screen.y) / len) / len);
      } else {
        const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
        move.addScaledVector(right, (mouse.x - m.x) * perPx).addScaledVector(up, -(mouse.y - m.y) * perPx);
        if (typed !== null) move.set(typed, 0, 0);
      }
    } else if (m.kind === "rotate") {
      angle = typed !== null ? THREE.MathUtils.degToRad(typed) : -(Math.atan2(mouse.y - c2.y, mouse.x - c2.x) - Math.atan2(m.y - c2.y, m.x - c2.x));
    } else {
      size = typed ?? Math.hypot(mouse.x - c2.x, mouse.y - c2.y) / Math.max(12, Math.hypot(m.x - c2.x, m.y - c2.y));
    }
    const view = cam.getWorldDirection(new THREE.Vector3()).negate();
    const axisV = m.axis === null ? view : new THREE.Vector3().setComponent(m.axis, 1);
    const spin = new THREE.Quaternion().setFromAxisAngle(axisV, angle);
    if (vertsMode) {
      const q = new THREE.Quaternion().setFromEuler(euler(from.rot));
      const mid = new THREE.Vector3();
      for (const i of vert) mid.add(V(from.mesh!.v.slice(i * 3, i * 3 + 3)));
      mid.divideScalar(vert.length);
      for (const i of vert) {
        // out to the world, change it there, and back into the object's own space
        const w = V(from.mesh!.v.slice(i * 3, i * 3 + 3)).multiply(V(from.scale)).applyQuaternion(q).add(V(from.loc));
        if (m.kind === "move") w.add(move);
        else if (m.kind === "rotate") w.sub(centre).applyQuaternion(spin).add(centre);
        else { const d = w.clone().sub(centre); if (m.axis === null) d.multiplyScalar(size); else d.setComponent(m.axis, d.getComponent(m.axis) * size); w.copy(centre).add(d); }
        w.sub(V(from.loc)).applyQuaternion(q.clone().invert()).divide(V(from.scale));
        o.mesh!.v.splice(i * 3, 3, round(w.x), round(w.y), round(w.z));
      }
    } else if (m.kind === "move") o.loc = [0, 1, 2].map((i) => round(from.loc[i] + move.getComponent(i))) as Vec;
    else if (m.kind === "rotate") {
      const q = spin.multiply(new THREE.Quaternion().setFromEuler(euler(from.rot)));
      const e = new THREE.Euler().setFromQuaternion(q, "ZYX");
      o.rot = [e.x, e.y, e.z].map((r) => round(THREE.MathUtils.radToDeg(r), 100)) as Vec;
    } else o.scale = from.scale.map((s, i) => round(m.axis === null || m.axis === i ? s * size : s)) as Vec;
    say2();
  }
  const finish = (ok: boolean) => {
    if (!modal) return;
    if (!ok) { const o = get(); if (o) Object.assign(o, modal.from); past.pop(); }
    op = ok ? { move: "Move", rotate: "Rotate", scale: "Scale" }[modal.kind] : "Cancelled";
    modal = null;
    change();
  };

  /* ---------------------------------------------------------------- the mouse, the fingers, the keys */

  const mouse = { x: 0, y: 0 };
  /** Where the pointer is on the viewport, in its own pixels (the whole desktop can be scaled). */
  const at = (e: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) * (el.clientWidth / r.width), y: (e.clientY - r.top) * (el.clientHeight / r.height) }; };
  const ray = new THREE.Raycaster();
  const aim = (p: { x: number; y: number }) => { place(); ray.setFromCamera(new THREE.Vector2((p.x / el.clientWidth) * 2 - 1, 1 - (p.y / el.clientHeight) * 2), cam); };
  function pick(p: { x: number; y: number }, more: boolean) {
    const o = get();
    if (mode === "edit" && o?.mesh) {
      // the nearest vertex to the pointer, the one in front when two share a spot
      const root = made.get(o.id)!.root;
      root.updateMatrixWorld();
      let best = -1, score = 18;
      for (let i = 0; i < o.mesh.v.length / 3; i++) {
        const w = V(o.mesh.v.slice(i * 3, i * 3 + 3)).applyMatrix4(root.matrixWorld), s = project(w), d = Math.hypot(s.x - p.x, s.y - p.y) + cam.position.distanceTo(w) * 0.05;
        if (d < score) { score = d; best = i; }
      }
      if (best < 0) vert = more ? vert : [];
      else vert = more ? (vert.includes(best) ? vert.filter((i) => i !== best) : [...vert, best]) : [best];
      return change();
    }
    aim(p);
    const hit = ray.intersectObjects(holder.children, true).find((h) => h.object.userData.id && objects.some((x) => x.id === h.object.userData.id && !x.hidden));
    active = hit ? (hit.object.userData.id as number) : null;
    vert = [];
    change();
  }

  const fingers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const down = (e: PointerEvent) => {
    el.focus({ preventScroll: true });
    const p = at(e);
    Object.assign(mouse, p);
    if (modal) { e.preventDefault(); finish(e.button !== 2); return; }
    if (e.target === axes) return onAxes(e);
    fingers.set(e.pointerId, p);
    if (fingers.size > 1) return;
    e.preventDefault();
    if (gizmo.visible && e.button === 0) {
      aim(p);
      const hit = ray.intersectObjects(gizmo.children, true)[0];
      if (hit) { api.grab("move", false, hit.object.parent!.userData.axis as 0 | 1 | 2, true); return hold(e, () => follow(), () => finish(true)); }
    }
    let moved = false, x = p.x, y = p.y;
    const dragTool = e.button === 0 && !e.shiftKey && !e.altKey && (tool === "rotate" || tool === "scale" || tool === "move") && get();
    aim(p);
    const onIt = dragTool && ray.intersectObjects(made.get(active!)?.root.children ?? [], true).some((h) => h.object.userData.id === active);
    hold(e, (m) => {
      const q = at(m);
      Object.assign(mouse, q);
      if (fingers.size > 1) return;
      if (!moved && Math.hypot(q.x - p.x, q.y - p.y) < 5) return;
      if (!moved && onIt && !modal) { Object.assign(mouse, p); api.grab(tool as Modal["kind"], false, null, true); Object.assign(mouse, q); }
      moved = true;
      if (modal) return follow();
      const dx = q.x - x, dy = q.y - y;
      x = q.x; y = q.y;
      if (m.shiftKey || e.button === 2) {
        const perPx = (2 * far * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / el.clientHeight;
        target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), -dx * perPx).addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), dy * perPx);
      } else if (m.ctrlKey || m.metaKey) api.zoom(Math.exp(dy * 0.01));
      else { yaw -= dx * 0.009; pitch = Math.max(-1.55, Math.min(1.55, pitch + dy * 0.009)); }
      dirty = true;
    }, () => {
      if (modal) return finish(true);
      if (!moved && e.button === 0) pick(p, e.shiftKey);
    });
  };
  const hold = (e: PointerEvent, go: (m: PointerEvent) => void, end: () => void) => {
    const move = (m: PointerEvent) => {
      if (fingers.has(m.pointerId)) fingers.set(m.pointerId, at(m));
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) api.zoom(pinch / d);
        pinch = d;
        return;
      }
      if (m.pointerId === e.pointerId) { if (modal) Object.assign(mouse, at(m)); go(m); }
    };
    const up = (m: PointerEvent) => {
      fingers.delete(m.pointerId); pinch = 0;
      if (m.pointerId !== e.pointerId) return;
      fingers.clear();
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      end();
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const onAxes = (e: PointerEvent) => {
    e.preventDefault();
    const r = axes.getBoundingClientRect(), px = (e.clientX - r.left) * (180 / r.width), py = (e.clientY - r.top) * (180 / r.height);
    let x = e.clientX, y = e.clientY, moved = false;
    hold(e, (m) => {
      if (!moved && Math.hypot(m.clientX - x, m.clientY - y) < 4) return;
      moved = true;
      yaw -= (m.clientX - x) * 0.012; pitch = Math.max(-1.55, Math.min(1.55, pitch + (m.clientY - y) * 0.012)); x = m.clientX; y = m.clientY; dirty = true;
    }, () => {
      if (moved) return;
      const b = balls.filter((b) => Math.hypot(b.x - px, b.y - py) < 24).sort((a, z) => z.z - a.z)[0];
      if (b) api.look(([["right", "left"], ["back", "front"], ["top", "bottom"]] as const)[b.i][b.s > 0 ? 0 : 1]);
    });
  };
  const hover = (e: PointerEvent) => { Object.assign(mouse, at(e)); if (modal && !modal.drag) follow(); };
  const wheel = (e: WheelEvent) => { e.preventDefault(); api.zoom(Math.exp(e.deltaY * 0.0012)); };
  const menu = (e: Event) => e.preventDefault();

  /** Blender's own keys. Returns true when the key was one of them. */
  function keys(e: KeyboardEvent): boolean {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, cmd = e.ctrlKey || e.metaKey;
    if (modal) {
      if (k === "Escape") finish(false);
      else if (k === "Enter" || k === " ") finish(true);
      else if (k === "x" || k === "y" || k === "z") { const a = "xyz".indexOf(k) as 0 | 1 | 2; modal.axis = modal.axis === a ? null : a; follow(); }
      else if (/^[\d.-]$/.test(k)) { modal.typed += k; follow(); }
      else if (k === "Backspace") { modal.typed = modal.typed.slice(0, -1); follow(); }
      return true;
    }
    if (cmd && k === "z") { if (e.shiftKey) api.redo(); else api.undo(); return true; }
    if (cmd) return false;
    if (e.shiftKey && k === "a") hooks.addAt(mouse.x, mouse.y);
    else if (e.shiftKey && k === "d") api.duplicate();
    else if (k === "g") api.grab("move");
    else if (k === "r") api.grab("rotate");
    else if (k === "s") api.grab("scale");
    else if (k === "x" || k === "Delete" || k === "Backspace") api.remove();
    else if (k === "Tab") api.mode(mode === "object" ? "edit" : "object");
    else if (k === "z") api.shading(shading === "solid" ? "ink" : shading === "ink" ? "wire" : "solid");
    else if (k === "a") api.all(!e.altKey);
    else if (k === "i") api.key();
    else if (k === " ") api.play();
    else if (k === "h" && active) api.hide(active);
    else if (k === "Home" || k === ".") api.frameAll();
    else if (k === "1") api.look(e.altKey ? "back" : "front");
    else if (k === "3") api.look(e.altKey ? "left" : "right");
    else if (k === "7") api.look(e.altKey ? "bottom" : "top");
    else if (k === "F12") hooks.render();
    else if (k === "?") hooks.shortcuts();
    else return false;
    return true;
  }

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", hover);
  el.addEventListener("wheel", wheel, { passive: false });
  el.addEventListener("contextmenu", menu);
  const size = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio * hooks.scale(), 2));
    gl.setSize(w, h);
    cam.aspect = w / h;
    // a tall narrow viewport backs away, so that the cube still fits
    cam.fov = w < h ? 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) * (h / w) * 0.8)) : 40;
    cam.updateProjectionMatrix();
    change();
  };
  const ro = new ResizeObserver(size);
  ro.observe(el); size();
  raf = requestAnimationFrame(tick);

  return {
    ...api,
    keys,
    dispose() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(raf); ro.disconnect(); drop(holder); drop(floor); drop(gizmo); drop(cursor); gl.dispose(); gl.domElement.remove(); axes.remove();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", hover); el.removeEventListener("wheel", wheel); el.removeEventListener("contextmenu", menu);
    },
  };
}
export type Engine = ReturnType<typeof engine>;
