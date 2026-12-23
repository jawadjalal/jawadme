"""Windows, menus, the dock and buttons, as nine-part pictures for CSS border-image.

    python frames.py <outdir>

The straight parts repeat every TILE px, so every wobble and every hatch line is periodic in TILE and nobody can find
the join. Light comes from the upper left, so shade is thrown down and to the right.
"""
import math, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent.parent / "wallpaper"))
from pen import stroke  # noqa: E402

K, SS = 3, 2                    # pixels per px in the file, and how much larger it is drawn
#        radius pad inner tile  line  shade pitch fill
FRAMES = {
    "win":   (12, 26, 24, 360, 1.45, 17, 3.0, None),
    "panel": (9, 18, 16, 270, 1.25, 10, 2.7, None),
    "dock":  (24, 5, 30, 360, 1.5, 0, 0, None),
    "btn":   (7, 3, 10, 90, 1.25, 0, 0, None),
    "ink":   (7, 3, 10, 90, 1.0, 0, 0, "solid"),
    "card":  (14, 12, 18, 270, 1.35, 6, 2.8, None),
}


def periodic(tile, seed, ks, amp):
    r = np.random.default_rng(seed); ph = r.random(len(ks)) * 2 * math.pi; a = r.uniform(.6, 1, len(ks)) / np.sqrt(np.arange(1, len(ks) + 1))
    a *= amp / np.sqrt((a**2).sum() / 2)
    return lambda s: sum(q * np.sin(2 * math.pi * k * s / tile + p) for q, k, p in zip(a, ks, ph))


def perimeter(W, H, r, step):
    """Points round the frame: x, y, outward normal, and the coordinate that repeats."""
    q = []
    for s in np.arange(r, W - r, step): q.append((s, 0, 0, -1, s, 0))
    for a in np.linspace(-90, 0, max(6, int(r * 1.6 / step))): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q.append((W - r + r*c, r + r*s, c, s, W - r + r*c, 1))
    for s in np.arange(r, H - r, step): q.append((W, s, 1, 0, s, 2))
    for a in np.linspace(0, 90, max(6, int(r * 1.6 / step))): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q.append((W - r + r*c, H - r + r*s, c, s, W - r + r*c, 3))
    for s in np.arange(W - r, r, -step): q.append((s, H, 0, 1, s, 4))
    for a in np.linspace(90, 180, max(6, int(r * 1.6 / step))): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q.append((r + r*c, H - r + r*s, c, s, r + r*c, 5))
    for s in np.arange(H - r, r, -step): q.append((0, s, -1, 0, s, 6))
    for a in np.linspace(180, 270, max(6, int(r * 1.6 / step))): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q.append((r + r*c, r + r*s, c, s, r + r*c, 7))
    q.append(q[0]); return np.array(q, float)


def frame(name, night):
    r, pad, inner, tile, lw, L, pitch, fill = FRAMES[name]
    W = H = tile + 2 * inner; n = (W + 2 * pad); S = K * SS
    ink, ground = np.zeros((n * S, n * S), np.float32), np.zeros((n * S, n * S), np.float32)
    P = perimeter(W, H, r, .5)
    small = name in ("btn", "ink")          # the tile gets squeezed on short sides, so those sides keep still
    f = [periodic(tile, 10 + i, (1, 2) if small else (1, 2, 3, 5, 8, 13), 0 if (small or name == "dock") and i % 2 else .3 if small else .34) for i in range(4)]
    g = periodic(tile, 30, (1,) if small else (1, 3, 7, 11), .16 if small else .20)
    side = {0: 0, 1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3}
    off = np.array([f[side[int(p[5])]](p[4]) for p in P]); off = cv2.GaussianBlur(off.reshape(-1, 1).astype(np.float32), (1, 0) if False else (1, 21), 6).ravel()
    X, Y = (P[:, 0] + P[:, 2] * off + pad) * S, (P[:, 1] + P[:, 3] * off + pad) * S
    if L:
        rr = np.random.default_rng(5); m = round(tile / pitch); J = rr.random((4, m)); d = np.array([.62, .785]) if not night else np.array([.62, .785])
        def throw(i, x, y, nx, ny, layer):
            e = nx * d[0] + ny * d[1]
            if e <= .05: return
            j = i % m; l = L * min(1, e * 1.5) * (.55 + .75 * J[0, j]) * (1 if layer == 0 else .55)
            th = math.atan2(d[1], d[0]) + (J[1, j] - .5) * .16 + (0 if layer == 0 else .75)
            t = np.linspace(-.02, 1, 14); c, s = math.cos(th), math.sin(th)
            xs, ys = (x + pad + c * l * t) * S, (y + pad + s * l * t) * S
            stroke(ground, xs, ys, np.full(14, (pitch * 1.5) * S), 14, 1.)
            stroke(ink, xs, ys, (1.55 * (1 - t) ** .8 + .30) * S * (.8 + .4 * J[2, j]) * (1 if layer == 0 else .75), 14, 1.)
        for layer in (0, 1):
            i0 = 0
            for i in range(int((W + H) / pitch)):
                s = i * pitch + pitch * .5 * layer
                if r * .9 < s < W - r: throw(i, s, H, 0, 1, layer)
                if r * .9 < s < H - r: throw(i, W, s, 1, 0, layer)
            for k, a0 in enumerate((-90, 0, 90)):
                cx, cy = ((W - r, r), (W - r, H - r), (r, H - r))[k]
                for q in np.arange(pitch * .5, r * math.pi / 2, pitch * .92):
                    a = math.radians(a0) + q / r; throw(int(cx + q) + 7 * k, cx + r * math.cos(a), cy + r * math.sin(a), math.cos(a), math.sin(a), layer)
    inside = np.zeros_like(ink); cv2.fillPoly(inside, [np.stack([X, Y], 1).round().astype(np.int32)], 1.)
    inside = cv2.GaussianBlur(inside, (0, 0), .6 * SS)
    ink *= 1 - (inside > .5); ground *= 1 - (inside > .5)
    if fill: ink = np.maximum(ink, inside)
    stroke(ink, X, Y, np.maximum(.5, lw * (1 + np.array([g(p[4]) for p in P]))) * S, len(X), 1.)
    a = np.maximum(ink, ground)
    if fill: a = ink
    k, a = (cv2.resize(q, (n * K, n * K), interpolation=cv2.INTER_AREA) for q in (ink, a)); c = np.clip(k / np.maximum(a, 1e-4), 0, 1)
    v = 18 + 237 * c if night else 255 - 237 * c
    return Image.fromarray(np.dstack([v.round().astype(np.uint8), (a * 255).round().astype(np.uint8)]), "LA")


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for name in FRAMES:
        for night in (0, 1): frame(name, night).convert("RGBA").save(out / f"{name}-{'night' if night else 'day'}.webp", quality=88, method=6, alpha_quality=92)
    print({k: dict(pad=v[1], slice=(v[1] + v[2]) * K, width=v[1] + v[2]) for k, v in FRAMES.items()})
