// What the page does before any of the program has arrived. Both of these are sent as text (Os.tsx) and may use nothing
// from outside themselves.

/** In the head: day or night, whether this is a first visit, and an early start on the one big picture. */
export function light() {
  const d = document.documentElement, wide = !matchMedia("(max-width: 760px) and (orientation: portrait)").matches;
  let t = "auto";
  d.dataset.booted = "1";
  // a refresh starts again at the front door, so the question is asked again (not when the page is reloading itself to recover)
  try {
    if ((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)?.type === "reload" && location.pathname !== "/" && !sessionStorage.getItem("again")) location.replace("/");
  } catch {}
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
  p.href = `/os/wall/${wide ? "wide" : "tall"}-${t}-${wide ? (matchMedia("(min-width: 1441px), (min-width: 761px) and (min-resolution: 1.4dppx)").matches ? 2160 : 1440) : 900}.avif`;
  document.head.append(p);
  const more = (href: string, how: "high" | "low") => { const q = p.cloneNode() as HTMLLinkElement; q.fetchPriority = how; q.href = href; document.head.append(q); };
  // A press before the program is here is kept, and done as soon as it is. Until then the thing that was pressed says so:
  // icons hop, buttons breathe (data-asked, in os.css). A link that has waited too long is simply followed.
  let early: HTMLElement | null = null, leave = 0;
  const drop = () => { early?.removeAttribute("data-asked"); clearTimeout(leave); };
  addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest?.<HTMLElement>("button, a.btn, a.as");
    if (d.dataset.live || !b || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); drop();
    early = b; b.dataset.asked = "1";
    if (b instanceof HTMLAnchorElement) leave = window.setTimeout(() => { if (!d.dataset.live) location.href = b.href; }, 9000);
  }, true);
  addEventListener("live", () => {
    drop();
    // the menus open on the way down, as they do on a Mac; everything else on the click
    if (early?.isConnected) { if (early.dataset.m) early.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); else early.click(); }
    early = null; try { sessionStorage.removeItem("again"); } catch {}
  }, { once: true });
  // bad wifi drops files: a picture is asked for again, and if the program itself never arrived the page starts over, once
  addEventListener("error", (e) => {
    const t = e.target as HTMLElement;
    if (t instanceof HTMLImageElement && t.src.startsWith(location.origin) && !t.dataset.again) { t.dataset.again = "1"; setTimeout(() => { t.src = `${t.src.split("?")[0]}?again`; }, 700); }
    if (t instanceof HTMLScriptElement && t.src.includes("/_next/")) setTimeout(() => {
      if (d.dataset.live && document.querySelector(".os")) return;
      try { if (sessionStorage.getItem("again")) return; sessionStorage.setItem("again", "1"); } catch { return; }
      location.reload();
    }, 3500);
  }, true);
  for (const f of ["win", "btn", "ink"]) more(`/os/frames/${f}-${t}.avif`, "high");
  if (d.dataset.booted === "1") more(`/os/wall/${wide ? "wide" : "tall"}-${t}-when.avif`, "low");
}

/** At the end of the page: the machine slides in once its icons are here, and London is drawn behind it, line by line. */
export function draw() {
  const root = document.documentElement, seen = <T extends Element>(q: string) => [...document.querySelectorAll<T>(q)].filter((e) => e.getClientRects().length);
  const get = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i); }, wait = (ms: number) => new Promise<null>((r) => setTimeout(r, ms, null));
  // nothing arrives half loaded: each piece waits for its own drawn edge, pictures and lettering, but never for long
  const show = (key: string, ms: number, needs: Promise<unknown>[]) => Promise.race([Promise.allSettled(needs), wait(ms)]).then(() => { root.dataset[key] = "1"; });
  const pics = (q: string) => seen<HTMLImageElement>(q).map((i) => i.decode()), pad = seen(".pad")[0];
  show("ready", 1500, [...["win", "btn", "ink"].map((f) => get(`/os/frames/${f}-${root.dataset.light}.avif`)), ...pics(".alert img, .notice img")]);
  show("hand", 3000, pad ? [document.fonts.load(`500 20px ${getComputedStyle(pad.querySelector(".words") || pad).fontFamily.split(",")[0]}`)] : []);
  show("on", 2500, pics(".dock img, .pdock img, .pgrid img, .icons img"));

  const late = () => { root.dataset.late = "1"; }, sheet = seen<HTMLCanvasElement>(".boot")[0];
  if (!sheet || root.dataset.booted === "0" || document.hidden) { root.dataset.booted = "0"; return late(); }
  const url = (getComputedStyle(sheet.parentElement!.querySelector(".scene")!).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1] || "", kind = /tall/.test(url) ? "tall" : "wide";
  // when.avif says, for every point of the picture, how far into the drawing the pen gets there
  const when = get(`/os/wall/${kind}-${root.dataset.light}-when.avif`).catch(() => null);
  Promise.race([get(url).catch(() => null), wait(7000)]).then(() => Promise.race([when, wait(500)])).then((map) => {
    const w = (sheet.width = map ? map.naturalWidth : 320), h = (sheet.height = map ? map.naturalHeight : 200), g = sheet.getContext("2d", { willReadFrequently: true })!;
    const z = new Uint8Array(w * h);
    if (map) { g.drawImage(map, 0, 0); const d = g.getImageData(0, 0, w, h).data; for (let i = 0; i < z.length; i++) z[i] = d[i * 4]; }
    // without the map it still goes from left to right
    else for (let i = 0; i < z.length; i++) z[i] = 30 + ((i % w) / w) * 190 + Math.random() * 30;
    const paper = root.dataset.light === "night" ? 0x121212 : 0xffffff, out = g.createImageData(w, h), px = new Uint32Array(out.data.buffer), ink = new Uint32Array(256);
    let from = 0;
    const tick = (now: number) => {
      from = from || now;
      const p = Math.min(1, (now - from) / 2300), t = 14 + 250 * (p < 0.75 ? p * 1.12 : 0.84 + 0.16 * (1 - (4 - 4 * p) ** 2));
      for (let v = 0; v < 256; v++) ink[v] = (Math.max(0, Math.min(255, (v - t) * 24 + 128)) << 24) | paper;
      for (let i = 0; i < px.length; i++) px[i] = ink[z[i]];
      g.putImageData(out, 0, 0);
      sheet.style.background = "none";
      if (p < 1) return requestAnimationFrame(tick);
      sheet.dataset.done = "1";
      late();
    };
    requestAnimationFrame(tick);
  });
}
