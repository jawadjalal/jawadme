import { beam } from "@/lib/beam";

// The first screen's one picture: a black sheet and a beam of bare paper from a lamp high on the right.
// Drawn once on the server, so there is no script and nothing moves.
const SHEETS = {
  wide: { w: 1440, h: 900, x: 1250, y: -60, r: 70, spread: 24, tilt: 156, rays: 14, open: 0.85 },
  tall: { w: 390, h: 844, x: 1600, y: 192, r: 40, spread: 23.3, tilt: 191.7, rays: 8, open: 0.5 },
};

export function Light() {
  return (
    <>
      {(Object.keys(SHEETS) as (keyof typeof SHEETS)[]).map((k) => {
        const s = SHEETS[k];
        return (
          <svg key={k} className={"light " + k} viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
            <path d={beam(s)} fill="#fff" />
          </svg>
        );
      })}
    </>
  );
}
