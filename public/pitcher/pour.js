// The counter: glasses on a shelf and one jug that pours into whichever you pick.
import { GLASS, JUG, outline, cavity, handlePath } from "./glass.js";
const RED = "#e3141b", RED_D = "#b30d15", RED_IN = "#7d0810", PINK = "#ff6a63";
const still = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const P = Object.fromEntries(Object.entries(JUG).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, new Path2D(v)]));
const PG = Object.fromEntries(Object.entries(GLASS).map(([k, g]) => [k, { out: new Path2D(outline(g)), cav: new Path2D(cavity(g)), handle: g.handle && new Path2D(handlePath(g)) }]));

export function counter(host, opt) {
  // opt: needs, selected[], multi, label(need) -> html, onChange(selected), pad() -> {l, r}, top, maxScale
  const cv = document.createElement("canvas"); cv.className = "scene"; cv.setAttribute("aria-hidden", "true");
  const box = document.createElement("div"); box.className = "cells"; box.setAttribute("role", "group"); box.setAttribute("aria-label", opt.name || "What startups need");
  host.append(cv, box);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, s = 1, js = 1, rest = { x: 0, y: 0 }, shelves = [];
  const items = opt.needs.map((n) => ({ n, g: GLASS[n], x: 0, y: 0, lv: 0, on: false, wob: 0, ph: 0 }));
  const jug = { x: 0, y: 0, a: 0, f: 1 };           // x,y = where the lip is
  let job = null, queue = [], drops = [], stream = null, raf = 0, last = 0, seen = true, t = 0, dead = false;
  const btns = items.map((it) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "cell"; b.innerHTML = opt.label ? opt.label(it.n) : it.n;
    b.setAttribute("aria-pressed", "false"); b.onclick = () => toggle(it.n, true);
    b.onpointerenter = (e) => { if (e.pointerType === "mouse" && it.on) { it.wob = Math.max(it.wob, 2.5); wake(); } };
    box.append(b); return b;
  });
  const lipAtRest = () => ({ x: rest.x + JUG.tip[0] * js, y: rest.y + JUG.tip[1] * js, a: 0, f: 1 });

  function layout() {
    const r = host.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const pad = opt.pad(), inner = W - pad.l - pad.r, n = items.length, phone = opt.shelves || W < 860;
    let cols, cell, rows;
    if (phone) { cols = { 5: 3, 6: 4, 9: 5 }[n] || Math.min(5, n + 1); rows = Math.ceil((n + 1) / cols); cell = Math.min(inner / cols, opt.shelves || W > 500 ? 160 : 116); s = Math.min(opt.maxScale && opt.shelves ? opt.maxScale : 0.95, cell / 84); js = s * 0.62; }
    else { const cap = opt.cell || 124; js = Math.min(opt.jugScale || opt.maxScale || 1, W / 1150); cell = Math.min(cap, (inner - 150 * js) / n); rows = 1; cols = n; s = Math.min(opt.maxScale || 1, cell / 92); }
    const labelH = opt.labelH ?? (phone ? 52 : 74), rowH = 118 * s + labelH + 16, floor = H - labelH;
    shelves = [];
    items.forEach((it, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      it.x = pad.l + cell * (col + 0.5); it.y = floor - (rows - 1 - row) * rowH;
      shelves[row] = it.y;
      const b = btns[i], h = 124 * s; Object.assign(b.style, { left: it.x - cell / 2 + "px", top: it.y - h + "px", width: cell + "px", height: h + labelH + "px", paddingTop: h + (phone ? 7 : 12) + "px" });
    });
    if (phone) { const col = n % cols; rest = { x: pad.l + cell * (col + 0.5) - 4, y: floor - (rows - 1 - Math.floor(n / cols)) * rowH }; if (n % cols === 0) rest = { x: pad.l + cell * (cols - 0.5), y: floor }; }
    else rest = { x: opt.jugAfter ? Math.min(pad.l + cell * n + 90 * js, W - pad.r - 80 * js) : W - pad.r - 86 * js, y: floor };
    if (!job) Object.assign(jug, lipAtRest());
    if (still.matches) settle(); draw();
  }
  function settle() { items.forEach((i) => (i.lv = i.on ? 1 : 0)); job = null; queue = []; stream = null; drops = []; Object.assign(jug, lipAtRest()); }

  function send(it) {
    const flip = it.x + 235 * js > W + 8 ? -1 : 1;
    const to = { x: it.x + 9 * js * flip, y: it.y - 118 * s - 74 * js, a: -1.2, f: flip };
    const d = Math.hypot(to.x - jug.x, to.y - jug.y);
    job = { it, from: { ...jug }, to, t: 0, d: clamp(0.34 + d / 1900, 0.42, 0.8), ph: "go" };
  }
  function home() { job = { from: { ...jug }, to: lipAtRest(), t: 0, d: 0.78, ph: "home" }; }
  function next() { let it; while ((it = queue.shift())) if (it.on && it.lv < 0.98) return send(it); if (!job || job.ph !== "home") home(); }

  function toggle(n, user) {
    const it = items.find((i) => i.n === n); if (!it) return;
    const on = !it.on;
    if (!opt.multi) items.forEach((i) => i !== it && (i.on = false));
    it.on = on; sync();
    if (user) opt.onChange?.(items.filter((i) => i.on).map((i) => i.n), n, on);
    if (still.matches) { settle(); return draw(); }
    if (on) { if (opt.multi && job && job.ph !== "home" && job.it?.on) queue.push(it); else { endStream(); send(it); } }
    else if (job?.it === it) { endStream(); next(); }
    wake();
  }
  function sync() { btns.forEach((b, i) => { b.setAttribute("aria-pressed", items[i].on); }); }
  function set(list, animate) {
    items.forEach((i) => (i.on = list.includes(i.n))); sync();
    if (!animate || still.matches) { settle(); draw(); } else { queue = items.filter((i) => i.on && i.lv < 0.98); next(); wake(); }
  }
  const surface = (it) => it.y - (it.g.y0 + (it.g.h * 0.86 - it.g.y0) * it.lv) * s * it.g.k;
  function startStream(it) { stream = { it, x: jug.x, y: jug.y, head: 0, vh: 160, tail: 0, vt: 0, on: true, f: jug.f }; }
  function endStream() { if (stream) stream.on = false; }

  function step(dt) {
    t += dt; let busy = false;
    if (job) {
      busy = true; job.t += dt; const k = job.ph === "pour" ? 1 : clamp(job.t / job.d, 0, 1), e = ease(k), { from, to } = job, px = jug.x;
      jug.x = lerp(from.x, to.x, e); jug.f = lerp(from.f, to.f, ease(clamp(k * 1.25, 0, 1)));
      const lift = Math.sin(Math.PI * k) * 34 * js * (job.ph === "go" ? 1 : 0.5);
      jug.y = lerp(from.y, to.y, e) - lift;
      if (job.ph === "go") jug.a = lerp(from.a, to.a, ease(clamp((k - 0.42) / 0.58, 0, 1))) + clamp((jug.x - px) * 0.012, -0.16, 0.16) * (1 - k);
      if (job.ph === "home") { jug.a = lerp(from.a, 0, ease(clamp(k * 1.7, 0, 1))); if (k === 1) job = null; }
      if (job?.ph === "go" && k === 1) { job.ph = "pour"; job.t = 0; startStream(job.it); }
      else if (job?.ph === "pour") {
        jug.a = job.to.a - 0.16 * Math.min(1, job.t / 0.5) ;
        if (job.it.lv >= 0.93 || !job.it.on) { endStream(); next(); }
      }
    }
    if (stream) {
      busy = true; const st = stream, end = surface(st.it);
      if (st.on) { st.x = jug.x; st.y = jug.y; }
      st.vh += 2600 * dt; st.head += st.vh * dt;
      if (!st.on) { st.vt += 2600 * dt; st.tail += st.vt * dt + 2; }
      const len = end - st.y;
      if (st.head >= len && st.tail < len && st.it.on) {
        st.it.lv = Math.min(1, st.it.lv + dt * 1.45); st.it.wob = Math.min(5, st.it.wob + 26 * dt);
        if (Math.random() < dt * 26) drops.push({ x: st.it.x + (Math.random() - 0.5) * 8, y: end, vx: (Math.random() - 0.5) * 120, vy: -90 - Math.random() * 150, r: 1.3 + Math.random() * 2, it: st.it });
      }
      if (st.tail >= len) stream = null;
    }
    for (const it of items) {
      if (!it.on && it.lv > 0) { it.lv = Math.max(0, it.lv - dt * 3.2); busy = true; }
      it.ph += dt * 11; if (it.wob > 0.04) { it.wob *= Math.exp(-dt * 2.1); busy = true; } else it.wob = 0;
    }
    drops = drops.filter((d) => { d.vy += 1300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y < d.it.y && !(d.vy > 0 && d.y > surface(d.it)); });
    return busy || drops.length > 0;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; shelves.forEach((y, i) => { if (i < shelves.length - 1) ctx.fillRect(opt.pad().l - 6, y, W - opt.pad().l - opt.pad().r + 12, 6); });
    const shadow = (x, y, w) => { ctx.fillStyle = "rgba(34,10,13,.10)"; ctx.beginPath(); ctx.ellipse(x + w * 0.18, y + 1.5, w, 3.2, 0, 0, 7); ctx.fill(); };
    for (const it of items) {
      const g = it.g, k = s * g.k, p = PG[it.n]; shadow(it.x, it.y, g.r(0) * k * 1.12);
      ctx.save(); ctx.translate(it.x, it.y); ctx.scale(k, k);
      if (p.handle) { ctx.lineWidth = g.w; ctx.strokeStyle = "#f3f9fc"; ctx.stroke(p.handle); ctx.lineWidth = 1.6; }
      ctx.fillStyle = "#f3f9fc"; ctx.fill(p.out); ctx.fillStyle = "#b9d3e3"; ctx.fill(p.cav);
      if (it.lv > 0.005) {
        const top = g.y0 + (g.h * 0.86 - g.y0) * it.lv, a = it.wob * Math.min(1, it.lv * 4) / g.k;
        const liquid = new Path2D(cavity(g, top, (x, w) => a * Math.sin((x / w) * 2.6 + it.ph) * (0.5 + 0.5 * Math.abs(x / w))));
        ctx.fillStyle = RED; ctx.fill(liquid); ctx.save(); ctx.clip(liquid); ctx.fillStyle = RED_D; ctx.fillRect(g.inner(top) * 0.42, -g.h, 60, g.h); ctx.restore();
      }
      // one highlight down the left wall, one thin rim
      ctx.beginPath(); const y1 = g.y0 + (g.h - g.y0) * 0.3, y2 = g.y0 + (g.h - g.y0) * 0.9;
      for (let i = 0; i <= 8; i++) { const y = lerp(y1, y2, i / 8); ctx[i ? "lineTo" : "moveTo"](-g.inner(y) * 0.72, -y); }
      ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,.62)"; ctx.stroke(); ctx.restore();
    }
    if (stream) {
      const st = stream, end = surface(st.it), len = end - st.y, a = Math.min(st.tail, len), b = Math.min(st.head, len);
      if (b > a) {
        const w = 7.5 * js + 1, X = (d) => st.x - st.f * 9 * js * Math.min(1, Math.sqrt(d / Math.max(1, len))) , n = 16;
        ctx.fillStyle = RED; ctx.beginPath();
        for (let i = 0; i <= n; i++) { const d = lerp(a, b, i / n); ctx.lineTo(X(d) - w * (0.62 - 0.26 * (d / len)) + Math.sin(d * 0.05 - t * 30) * 0.6, st.y + d); }
        for (let i = n; i >= 0; i--) { const d = lerp(a, b, i / n); ctx.lineTo(X(d) + w * (0.62 - 0.26 * (d / len)) + Math.sin(d * 0.06 - t * 26) * 0.6, st.y + d); }
        ctx.fill();
      }
    }
    ctx.fillStyle = RED; for (const d of drops) { ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    // jug: placed by its lip, so the stream always leaves the right spot
    const [tx, ty] = JUG.tip, air = clamp((rest.y - (jug.y - ty * js)) / 200, 0, 1);
    if (air < 0.5) { ctx.globalAlpha = 1 - air * 2; shadow(jug.x - tx * js, rest.y, 34 * js); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(jug.x, jug.y); ctx.scale(js * (Math.abs(jug.f) < 0.12 ? 0.12 * (jug.f < 0 ? -1 : 1) : jug.f), js); ctx.rotate(jug.a); ctx.translate(-tx, -ty);
    ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.strokeStyle = RED_D; ctx.stroke(P.handle); 
    ctx.fillStyle = RED; ctx.fill(P.body); ctx.fillStyle = RED_D; ctx.fill(P.shade); ctx.fillStyle = PINK; ctx.fill(P.shine); ctx.fillStyle = RED_IN; ctx.fill(P.mouth); ctx.restore();
  }
  function frame(now) { raf = 0; if (dead) return; const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now; const busy = step(dt); draw(); if (busy && seen) raf = requestAnimationFrame(frame); }
  function wake() { if (!raf && seen && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  const ro = new ResizeObserver(layout); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(cv);
  layout(); if (opt.selected?.length) set(opt.selected, false);
  return { set, toggle, destroy() { dead = true; ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); cv.remove(); box.remove(); } };
}

// The red tide the page ends in: a row of springs, pushed by the pointer.
export function tide(host) {
  const cv = document.createElement("canvas"); cv.className = "tide"; cv.setAttribute("aria-hidden", "true"); host.prepend(cv);
  const ctx = cv.getContext("2d"), N = 90, y = new Float32Array(N), v = new Float32Array(N); let W, H, dpr, raf = 0, seen = false, last = 0, px = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; draw(0); };
  const base = (i, t) => Math.sin(i * 0.16 + t * 1.1) * 7 + Math.sin(i * 0.07 - t * 0.7) * 9;
  function layer(t, off, col, k) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H + 2); for (let i = 0; i < N; i++) ctx.lineTo((i / (N - 1)) * W, H * 0.62 + off + base(i * k, t * (2 - k)) + y[i] * k); ctx.lineTo(W, H + 2); ctx.fill(); }
  function draw(t) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); layer(t + 2, -13, "#ff6a63", 0.8); layer(t, 0, RED, 1); }
  function frame(now) { raf = 0; const dt = Math.min(0.033, (now - last) / 1000); last = now; for (let q = 0; q < 2; q++) { for (let i = 0; i < N; i++) { const l = y[Math.max(0, i - 1)], r = y[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * y[i]) * 180 - y[i] * 14 - v[i] * 1.6) * dt * 0.5; } for (let i = 0; i < N; i++) y[i] = clamp(y[i] + v[i] * dt * 0.5, -46, 46); } draw(now / 1000); if (seen) raf = requestAnimationFrame(frame); }
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting && !still.matches; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }); io.observe(cv);
  const move = (e) => { const r = cv.getBoundingClientRect(), Y = e.clientY - r.top; const sp = clamp(e.clientX - px, -60, 60); px = e.clientX; if (Y > -20 && Y < H + 90) { const c = Math.round(((e.clientX - r.left) / W) * (N - 1)); for (let i = -4; i <= 4; i++) if (v[c + i] !== undefined) v[c + i] -= Math.abs(sp) * 2.4 * (1 - Math.abs(i) / 5); } };
  addEventListener("pointermove", move, { passive: true }); const ro = new ResizeObserver(size); ro.observe(cv);
  return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); };
}
