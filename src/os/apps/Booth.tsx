"use client";

// The camera, drawn in ink as it runs. Every line is worked out on this machine and no picture leaves it.

import { useEffect, useRef, useState } from "react";
import type { AppProps } from "../Desktop";
import { Bar } from "./ui";

const W = 960, H = 640, S = 4, CW = W / S, CH = H / S;
/** One pass of the pen per tone: how dark it must be, the angle, the gap between lines, how heavy. */
const PASS = [[0.74, -45, 9, 1.1], [0.55, -45, 9, 1.3], [0.4, 45, 9, 1.3], [0.24, 0, 7, 1.7]] as const;

function ink(g: CanvasRenderingContext2D, L: Float32Array, fg: string, bg: string) {
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = fg; g.lineCap = "round";
  PASS.forEach(([lim, deg, gap, wide], n) => {
    const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), R = Math.hypot(W, H) / 2;
    g.lineWidth = wide; g.beginPath();
    for (let o = -R + (n === 1 ? gap / 2 : 0); o < R; o += gap) {
      let on = false;
      for (let t = -R; t < R; t += 5) {
        const w = Math.sin(t * 0.045 + o) * 0.9, x = W / 2 + dx * t - dy * (o + w), y = H / 2 + dy * t + dx * (o + w), i = (y / S) | 0, j = (x / S) | 0;
        const dark = i >= 0 && j >= 0 && i < CH && j < CW && L[i * CW + j] < lim;
        if (dark && on) g.lineTo(x, y); else if (dark) g.moveTo(x, y);
        on = dark;
      }
    }
    g.stroke();
  });
  // the outline, wherever the light changes fast
  g.lineWidth = 2; g.beginPath();
  for (let i = 2; i < CH - 2; i++) for (let j = 2; j < CW - 2; j++) {
    const p = i * CW + j, gx = L[p + 1] - L[p - 1], gy = L[p + CW] - L[p - CW], m = Math.hypot(gx, gy);
    if (m > 0.15) { const x = j * S, y = i * S, u = (-gy / m) * 3.4, v = (gx / m) * 3.4; g.moveTo(x - u, y - v); g.lineTo(x + u, y + v); }
  }
  g.stroke();
}

export default function Booth(_: AppProps) {
  const out = useRef<HTMLCanvasElement>(null), video = useRef<HTMLVideoElement>(null), stop = useRef<(() => void) | null>(null);
  const [mode, setMode] = useState<"off" | "live" | "still" | "no">("off");
  const small = useRef<CanvasRenderingContext2D | null>(null);

  const draw = (src: CanvasImageSource, w: number, h: number, flip: boolean) => {
    small.current ??= Object.assign(document.createElement("canvas"), { width: CW, height: CH }).getContext("2d", { willReadFrequently: true })!;
    const s = small.current, k = Math.max(CW / w, CH / h);
    s.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? CW : 0, 0);
    s.filter = "blur(.7px)";
    s.drawImage(src, (CW - w * k) / 2, (CH - h * k) / 2, w * k, h * k);
    const d = s.getImageData(0, 0, CW, CH).data, L = new Float32Array(CW * CH);
    let lo = 1, hi = 0;
    for (let i = 0; i < L.length; i++) { const v = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; L[i] = v; if (i % 7 === 0) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    const r = Math.max(0.2, hi - lo);
    for (let i = 0; i < L.length; i++) L[i] = Math.pow((L[i] - lo) / r, 0.8);
    const night = document.documentElement.dataset.light === "night";
    if (night) for (let i = 0; i < L.length; i++) L[i] = 1 - L[i];
    ink(out.current!.getContext("2d")!, L, night ? "#fff" : "#121212", night ? "#121212" : "#ffffff");
  };
  const off = () => { stop.current?.(); stop.current = null; };
  useEffect(() => off, []);
  const live = async () => {
    try {
      const cam = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 640, facingMode: "user" }, audio: false }), v = video.current!;
      v.srcObject = cam; await v.play();
      let raf = 0, last = 0;
      const tick = (t: number) => { if (t - last > 40 && v.videoWidth) { last = t; draw(v, v.videoWidth, v.videoHeight, true); } raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      stop.current = () => { cancelAnimationFrame(raf); cam.getTracks().forEach((t) => t.stop()); v.srcObject = null; };
      setMode("live");
    } catch { setMode("no"); }
  };
  const still = async (f?: File) => { if (!f) return; try { const b = await createImageBitmap(f); off(); draw(b, b.width, b.height, false); setMode("still"); } catch { setMode("no"); } };
  const save = () => out.current!.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "you-in-ink.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  const on = mode === "live" || mode === "still";
  return (
    <div className="col booth">
      <Bar title="Booth" />
      <div className="plate">
        <canvas ref={out} width={W} height={H} hidden={!on} aria-label="You, in ink" />
        <video ref={video} playsInline muted hidden />
        {on ? null : <div><img className="inked" src="/ink/m-pigeon.webp" alt="" width={150} height={150} /><h2>{mode === "no" ? "No camera here." : "See yourself in ink"}</h2><p>{mode === "no" ? "Use a picture instead." : "It's drawn on your machine and never leaves it."}</p></div>}
      </div>
      <footer className="cap">
        <label className="btn">Use a picture<input type="file" accept="image/*" className="sr" onChange={(e) => still(e.target.files?.[0])} /></label>
        {mode === "live" ? <button className="btn" onClick={() => { off(); setMode("still"); }}>Hold it there</button> : <button className="btn" onClick={live}>Turn on the camera</button>}
        <button className="btn pri" disabled={!on} onClick={save}><span>Keep it</span></button>
      </footer>
    </div>
  );
}
