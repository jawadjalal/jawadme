"use client";

// A London pigeon on the edge of the footer. It potters about, and walks off when you come near, like they do.

import { useEffect, useRef } from "react";

export function Pigeon() {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current!, home = el.parentElement!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0.78, to = 0.78, face = 1, raf = 0, last = 0, step = 0, seen = false, rest = 1500, peck = 0;
    const frame = (now: number) => {
      raf = 0;
      if (!seen) return;
      const dt = Math.max(0, Math.min(50, now - last)), w = home.clientWidth - el.offsetWidth;
      last = now;
      const gap = (to - x) * w;
      if (Math.abs(gap) > 2) {
        const fast = Math.abs(gap) > 220 ? 0.2 : 0.075;
        face = Math.sign(gap);
        x += (face * Math.min(Math.abs(gap), fast * dt)) / w;
        step += dt * fast * 0.13;
        peck = 0;
      } else {
        rest -= dt;
        peck = rest < 700 && rest > 0 ? Math.abs(Math.sin((rest / 700) * Math.PI * 2)) : 0;
        if (rest < 0) {
          rest = 2200 + Math.random() * 3200;
          to = Math.min(0.97, Math.max(0.03, x + (Math.random() - 0.5) * 0.22));
        }
      }
      const walk = Math.abs(gap) > 2;
      // a pigeon's head stops while its body catches up: the walk is a rock, not a glide
      const rock = walk ? Math.sin(step) * 4 : peck * 24;
      el.style.transform = `translate(${(x * w).toFixed(1)}px, ${walk ? -Math.abs(Math.sin(step)) * 3 : 0}px) scaleX(${face}) rotate(${rock.toFixed(2)}deg)`;
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      last = performance.now();
      if (seen && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(home);
    const scare = (e: PointerEvent) => {
      if (!seen) return;
      const b = el.getBoundingClientRect(), dx = b.left + b.width / 2 - e.clientX, dy = b.top + b.height / 2 - e.clientY;
      if (Math.hypot(dx, dy) > 130) return;
      const w = home.clientWidth - el.offsetWidth;
      let way = Math.sign(dx) || 1;
      if ((way > 0 && x > 0.88) || (way < 0 && x < 0.12)) way = -way; // cornered: past you it is
      to = Math.min(0.97, Math.max(0.03, x + (way * 380) / w));
      rest = 2600;
    };
    addEventListener("pointermove", scare, { passive: true });
    addEventListener("pointerdown", scare, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("pointermove", scare);
      removeEventListener("pointerdown", scare);
    };
  }, []);
  return (
    <div className="ledge" aria-hidden="true">
      <img ref={ref} src="/ink/m-pigeon.webp" alt="" width={320} height={320} loading="lazy" draggable={false} />
    </div>
  );
}
