"use client";

// Jawad's face, live. He looks at the pointer, blinks, dozes off when it is late in London, and his hair is on springs:
// take a curl, let go, it boings. The still underneath is the same drawing and stays if WebGL does not come up.

import { useEffect, useRef, useState } from "react";
import { FRAG, VERT } from "./face.glsl";

/** The canvas, in face widths: room above and beside the head for a stretched curl. */
const BOX = [-0.3, -0.36, 1.3, 1.04] as const;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = src;
  });

const londonHour = () => Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }).format(new Date())) % 24;

/** One value on a spring. */
class Spring {
  v = 0;
  constructor(public x = 0, private k = 120, private c = 16) {}
  step(to: number, dt: number) {
    this.v += (-this.k * (this.x - to) - this.c * this.v) * dt;
    this.x += this.v * dt;
  }
  get still() {
    return Math.abs(this.v) < 0.002 && Math.abs(this.x) < 0.0006;
  }
}

export function Face({ says = [], className = "" }: { says?: readonly string[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hair = useRef<HTMLButtonElement>(null);
  const [live, setLive] = useState(false);
  const [n, setN] = useState(0); // curls pulled so far: what he says next

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, hit = hair.current!;
    const opts: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: false };
    const gl2 = cv.getContext("webgl2", opts) as WebGL2RenderingContext | null; // for smaller copies of the drawing, so its lines stay lines at any size
    const gl = gl2 ?? (cv.getContext("webgl", opts) as WebGLRenderingContext | null);
    if (!gl) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false, ready = false, raf = 0, seen = true, last = 0;
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K, fn: (e: WindowEventMap[K]) => void) => {
      t.addEventListener(type, fn as EventListener, { passive: true });
      off.push(() => t.removeEventListener(type, fn as EventListener));
    };

    const lx = new Spring(), ly = new Spring(), sx = new Spring(0, 90, 5), sy = new Spring(0, 90, 5), brow = new Spring(0, 160, 18), smile = new Spring(0, 90, 16);
    // three curls can be in the air at once; the last slot is the ruffle a passing pointer leaves
    const curls = [0, 1, 2].map(() => ({ at: [0, 0], x: new Spring(0, 330, 6.5), y: new Spring(0, 330, 6.5) }));
    let slot = 0, held = -1, from = [0, 0], to = [0, 0], moved = 0;
    let target = [0, 0], lastMove = -1e9, blinkAt = 1800, blink = 0, wince = 0;
    const late = londonHour() < 7;

    const point = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.width];
    };
    const wake = () => {
      if (!raf && seen && !dead && ready) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    let prev: number[] | null = null;
    on(window, "pointermove", (e) => {
      const p = point(e);
      lastMove = performance.now();
      const b = el.getBoundingClientRect();
      if (!calm || held >= 0) target = [clamp((p[0] - 0.54) * b.width / 420, -1, 1), clamp((p[1] - 0.58) * b.width / 340, -1, 1)];
      if (held >= 0) {
        const d = [p[0] - from[0], p[1] - from[1]], l = Math.hypot(d[0], d[1]) || 1, s = (0.34 * Math.tanh(l / 0.34)) / l;
        to = [d[0] * s, d[1] * s];
        moved = Math.max(moved, l);
      } else if (prev && !calm && e.pointerType === "mouse" && e.target === hit) {
        const c = curls[2];
        c.at = p;
        c.x.v = clamp(c.x.v + (p[0] - prev[0]) * 5, -1.1, 1.1);
        c.y.v = clamp(c.y.v + (p[1] - prev[1]) * 5, -1.1, 1.1);
      }
      prev = p;
      wake();
    });
    on(hit, "pointerdown", (e) => {
      slot = (slot + 1) % 2;
      held = slot;
      from = point(e);
      to = [0, 0];
      moved = 0;
      const c = curls[held];
      c.at = from;
      c.x.x = c.y.x = c.x.v = c.y.v = 0;
      el.dataset.held = "";
      wake();
    });
    const pluck = () => {
      const c = curls[slot];
      c.x.v += 1.4;
      c.y.v -= 4.2;
    };
    const drop = (e: PointerEvent) => {
      if (held < 0) return;
      if (e.type === "pointerup" && moved < 0.02) pluck(); // a tap is a flick
      held = -1;
      delete el.dataset.held;
      setN((v) => v + 1);
      wake();
    };
    on(window, "pointerup", drop);
    on(window, "pointercancel", drop);
    on(hit, "keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      slot = (slot + 1) % 2;
      curls[slot].at = [0.62, 0.16];
      pluck();
      setN((v) => v + 1);
      wake();
    });

    let u: Record<string, WebGLUniformLocation | null> = {};
    const draw = () => {
      gl.uniform2f(u.look, lx.x, ly.x);
      gl.uniform2f(u.sway, sx.x, sy.x);
      gl.uniform1f(u.brow, brow.x);
      gl.uniform1f(u.smile, smile.x);
      gl.uniform2f(u.lid, clamp(blink, 0, 1), clamp(Math.max(blink, wince), 0, 1));
      gl.uniform4fv(u["pull[0]"], curls.flatMap((c) => [c.at[0], c.at[1], c.x.x, c.y.x]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const frame = (now: number) => {
      raf = 0;
      if (dead || !seen) return;
      let dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const idle = now - lastMove;
      if (idle > 2600 && held < 0) target = [0, 0];
      blinkAt -= dt * 1000;
      if (blinkAt < -170) blinkAt = 2400 + Math.random() * 3800;
      const shut = blinkAt < 0 && !calm ? Math.sin((-blinkAt / 170) * Math.PI) : 0;
      const nap = late && !calm ? (idle > 5000 ? 1 : 0.42) : 0;
      const pulling = held >= 0 ? Math.hypot(to[0], to[1]) : 0;
      blink += (Math.max(shut, held >= 0 ? 0 : nap) - blink) * Math.min(1, dt * (shut ? 60 : 9));
      wince += ((pulling > 0.05 ? clamp(pulling * 3.4, 0, 0.8) : 0) - wince) * Math.min(1, dt * 14);
      while (dt > 0) {
        const h = Math.min(dt, 1 / 240);
        dt -= h;
        const vx = lx.v, vy = ly.v;
        lx.step(target[0], h);
        ly.step(target[1], h);
        sx.step(clamp(-vx * 0.012, -0.05, 0.05), h);
        sy.step(clamp(-vy * 0.01, -0.04, 0.04), h);
        brow.step(held >= 0 ? 1.25 : 0, h);
        smile.step(held >= 0 ? -0.5 : idle < 2600 && !calm ? 0.35 : 0, h);
        curls.forEach((c, i) => {
          if (i === held) {
            c.x.x += (to[0] - c.x.x) * Math.min(1, h * 26);
            c.y.x += (to[1] - c.y.x) * Math.min(1, h * 26);
          } else {
            c.x.step(0, h);
            c.y.step(0, h);
          }
        });
      }
      draw();
      const busy = held >= 0 || !calm || curls.some((c) => !c.x.still || !c.y.still) || !brow.still || !lx.still;
      if (busy) raf = requestAnimationFrame(frame);
    };

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    Promise.all(["/me/face.webp", "/me/iris.webp", "/me/mask.png"].map(load))
      .then((ims) => {
        if (dead) return;
        const prog = gl.createProgram()!;
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "face shader");
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        u = Object.fromEntries(["box", "face", "iris", "mask", "look", "sway", "brow", "smile", "lid", "pull[0]"].map((k) => [k, gl.getUniformLocation(prog, k)]));
        gl.uniform4f(u.box, ...BOX);
        ims.forEach((im, i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
          if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
          gl.uniform1i([u.face, u.iris, u.mask][i], i);
        });
        const ro = new ResizeObserver(() => {
          const r = Math.min(2, devicePixelRatio);
          cv.width = Math.round(cv.clientWidth * r);
          cv.height = Math.round(cv.clientHeight * r);
          gl.viewport(0, 0, cv.width, cv.height);
          draw();
        });
        ro.observe(cv);
        const io = new IntersectionObserver(([x]) => {
          seen = x.isIntersecting;
          wake();
        });
        io.observe(el);
        off.push(() => ro.disconnect(), () => io.disconnect());
        ready = true;
        setLive(true);
        wake();
      })
      .catch(() => {}); // the still stays
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      off.forEach((f) => f());
    };
  }, []);

  const line = n ? says[Math.min(n, says.length) - 1] : null;
  return (
    <div ref={root} className={"face " + className} data-live={live || undefined}>
      <img src="/me/still.webp" alt="Jawad Jalal, drawn in ink: a mop of curls, big eyes" width={900} height={900} fetchPriority="high" />
      <canvas ref={canvas} aria-hidden="true" />
      <button ref={hair} type="button" className="hair" aria-label="Pull Jawad's hair" />
      <p className="says hand" role="status">{line ? <span key={n}>{line}</span> : null}</p>
    </div>
  );
}
