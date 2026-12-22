// Light as paper: a lamp throws a white beam and its edge breaks into rays (after Hypjam's ink system, beam.mjs).
// Everything is in px on a sheet of w by h. `tilt` 0 points right, 90 down. `spread` is the half angle.
const rad = (d: number) => (d * Math.PI) / 180;
const n = (v: number) => v.toFixed(1);

export function beam({ x, y, r, w, h, spread = 24, tilt = 0, rays = 34, open = 1 }: { x: number; y: number; r: number; w: number; h: number; spread?: number; tilt?: number; rays?: number; open?: number }) {
  const back = r / Math.tan(rad(spread));
  const ax = x - back * Math.cos(rad(tilt)), ay = y - back * Math.sin(rad(tilt)), far = 2 * (w + h);
  const at = (deg: number, d = far) => `${n(ax + d * Math.cos(rad(deg + tilt)))} ${n(ay + d * Math.sin(rad(deg + tilt)))}`;
  const near = back / Math.cos(rad(spread));
  const core = `M${at(-spread, near)}L${at(-spread)}L${at(spread)}L${at(spread, near)}Z`;
  let edge = "";
  for (const side of [-1, 1]) {
    let a = spread;
    for (let i = 0; i < rays; i++) {
      const f = i / rays, step = (0.62 + f * 0.5) * open;
      const width = step * (0.86 - 0.8 * f ** 0.62);
      const lo = a + step - width;
      const from = near * (1.02 + f * 1.1 + (i % 3) * 0.05);
      edge += `M${at(side * (lo + width / 2), from)}L${at(side * lo)}L${at(side * (lo + width))}Z`;
      a += step;
    }
  }
  return core + edge;
}
