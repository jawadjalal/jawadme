// What the page does before any of the program has arrived. Both of these are sent as text (Os.tsx) and may use nothing
// from outside themselves.

/** In the head: day or night, whether this is a first visit, and an early start on the one big picture. */
export function light() {
  const d = document.documentElement, wide = !matchMedia("(max-width: 760px)").matches;
  let t = "auto";
  d.dataset.booted = "1";
  try {
    t = JSON.parse(localStorage.getItem("jawados") || "{}").theme || "auto";
    if (sessionStorage.getItem("booted") || matchMedia("(prefers-reduced-motion: reduce)").matches) d.dataset.booted = "0";
    sessionStorage.setItem("booted", "1");
  } catch {}
  if (t === "auto") {
    // the same sum as sun.ts
    const n = new Date(), R = Math.PI / 180, k = (+n - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5, e = -23.44 * Math.cos(((k + 10) / 365) * 2 * Math.PI) * R, l = 51.5 * R, h = n.getUTCHours() + n.getUTCMinutes() / 60;
    t = Math.asin(Math.sin(l) * Math.sin(e) + Math.cos(l) * Math.cos(e) * Math.cos((h - 12) * 15 * R)) / R < -1 ? "night" : "day";
  }
  d.dataset.light = t;
  const p = document.createElement("link");
  p.rel = "preload"; p.as = "image"; p.type = "image/avif"; p.fetchPriority = "high";
  p.href = `/os/wall/${wide ? "wide" : "tall"}-${t}-${wide ? (matchMedia("(min-width: 1441px), (min-resolution: 1.4dppx)").matches ? 2160 : 1440) : 900}.avif`;
  document.head.append(p);
}

/** Under the drawing: a pencil shades London in, corner to corner, behind a machine that is already on. */
export function pencil() {
  const root = document.documentElement, late = () => { root.dataset.late = "1"; };
  const boot = [...document.querySelectorAll<HTMLElement>(".boot")].find((b) => b.offsetParent || b.getClientRects().length);
  if (!boot || root.dataset.booted === "0" || document.hidden) { root.dataset.booted = "0"; return late(); }
  const c = boot.querySelector("canvas")!, pen = boot.querySelector("svg")!, g = c.getContext("2d")!, w = innerWidth, h = innerHeight, k = w * h > 900000 ? 0.5 : 0.75, TIME = 1400;
  c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  g.scale(k, k);
  g.fillStyle = getComputedStyle(c).backgroundColor;
  g.fillRect(0, 0, w, h);
  c.style.background = "none";
  g.globalCompositeOperation = "destination-out";
  g.lineCap = "round";
  // back and forth across the sheet at the slope the shading has, from the top left to the bottom right
  const out: number[][] = [], n = Math.round((w + h) / Math.max(150, (w + h) / 15)), pad = 60;
  for (let i = 0; i <= n; i++) {
    const s = -pad + ((w + h + pad * 2) * i) / n; // the line x + y = s
    const top = s < w + pad ? [s + pad, -pad] : [w + pad, s - w - pad], foot = s < h + pad ? [-pad, s + pad] : [s - h - pad, h + pad];
    out.push(...(i % 2 ? [foot, top] : [top, foot]));
  }
  const at = [0];
  for (let i = 1; i < out.length; i++) at.push(at[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const all = at[at.length - 1], fat = (w + h) / 26;
  // a pencil's edge is many edges
  const hairs = Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * fat * 1.75 * 0.7, i % 8 ? fat * 0.34 : 2 + (i % 3)]);
  const point = (d: number) => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [out[i - 1][0] + (out[i][0] - out[i - 1][0]) * t, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * t, i]; };
  let last = 0, from = 0;
  const tick = (now: number) => {
    from = from || now;
    const t = Math.min(1, (now - from) / TIME), to = all * (t < 0.5 ? 2 * t * t * 0.9 + 0.1 * t : 1 - (2 - 2 * t) ** 2 * 0.45 - 0.05 * (1 - t));
    let d = last;
    while (d < to) {
      const [x0, y0, i] = point(d), next = Math.min(to, d + 90, at[i] > d + 0.01 ? at[i] : to), [x1, y1] = point(next);
      for (const [o, wide] of hairs) { g.lineWidth = wide; g.beginPath(); g.moveTo(x0 + o, y0 + o); g.lineTo(x1 + o, y1 + o); g.stroke(); }
      d = next > d ? next : to;
    }
    last = to;
    const [x, y] = point(to);
    pen.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (t < 1) return requestAnimationFrame(tick);
    boot.dataset.done = "1";
    late();
  };
  // the drawing the stylesheet picked for this screen, decoded, so the pencil never uncovers a blank
  const url = (getComputedStyle(boot.parentElement!.querySelector(".scene")!).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1];
  let off = false;
  const go = () => { if (!off) { off = true; requestAnimationFrame(tick); } };
  const im = new Image();
  im.src = url || "";
  im.decode().then(go, go);
  setTimeout(go, 6000);
}
