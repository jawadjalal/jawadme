// A paper plane in ink, drawn so it stays sharp at any size: on the ask, and on the share cards.

const N = "303 52", L = "17 148", A = "98 182", K = "110 268", B = "131 198", C = "157 223", R = "210 268";

/** Hatching as plain lines, since the share-card renderer has no patterns. Each runs from the fold to the shaded edge. */
const HATCH = Array.from({ length: 20 }, (_, i) => {
  const t = i / 20, x = 98 + 205 * t, y = 182 - 130 * t, u = 131 + 172 * t, v = 198 - 146 * t;
  return `M${x.toFixed(1)} ${y.toFixed(1)}L${(u - 4).toFixed(1)} ${(v + 14 * (1 - t)).toFixed(1)}`;
}).join("") + Array.from({ length: 7 }, (_, i) => `M${100 + i * 1.6} ${192 + i * 11}L${131 - i * 2.6} ${204 + i * 9}`).join("");

export function Plane({ size }: { size?: number }) {
  return (
    <svg viewBox="0 30 320 256" width={size} height={size ? size * 0.8 : undefined} fill="#fff" stroke="#121212" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={`M${N}L${A}L${K}L${B}Z`} fill="#fff" />
      <path d={HATCH} strokeWidth="4" fill="none" />
      <path d={`M${B}L${K}L${C}Z`} />
      <path d={`M${N}L${L}L${A}Z`} />
      <path d={`M${N}L${B}L${R}Z`} />
    </svg>
  );
}
