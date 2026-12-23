"""Clouds, drawn the way they are in old ink skies: arcs heaped on arcs, a flat hatched floor that is never closed.

    python clouds.py <outdir> [scale]
"""
import math, sys
import numpy as np, cv2
from PIL import Image
from pen import hatch, noise, stroke, smooth

SHAPES = [  # width, height, peaks (centre, height, spread), seed
    (560, 190, [(-.20, 1.0, .26), (.30, .62, .22), (-.62, .34, .2)], 3),
    (400, 120, [(.12, 1.0, .28), (-.42, .55, .24)], 8),
    (250, 66, [(-.1, 1.0, .34), (.5, .5, .2)], 5),
    (760, 170, [(.28, 1.0, .20), (-.12, .66, .24), (-.6, .42, .24), (.7, .4, .16)], 12),
]


def cloud(k, S, night):
    W, H, peaks, seed = SHAPES[k]
    r = np.random.default_rng(seed)
    pw, ph = round((W + 60) * S), round((H + 46) * S)
    C, A, T = (np.zeros((ph, pw), np.float32) for _ in range(3))
    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    base = (H + 18) * S
    env = lambda u: max(max(h * math.exp(-((u - c) / s)**2) for c, h, s in peaks), .20 * (1 - abs(u)**4)) * (1 - abs(u)**5)
    lobes = []
    n = int(W / 9)
    for i in range(n):              # the skyline of the cloud, big lobes first so little ones sit in front
        u = -0.97 + 1.94 * (i + r.random() * .8) / n; e = env(u)
        R = H * (.10 + .19 * r.random()**1.6) * (.45 + .75 * e)
        lobes.append((u, e * H * .98 - R, R, 0))
    for i in range(int(n * .95)):   # the body, coming forward and down
        u = r.uniform(-.92, .92); e = env(u); d = r.random()
        R = H * (.12 + .22 * r.random()) * (.5 + .6 * e)
        lobes.append((u, max(R * .1, (e * H - R) * (1 - d) * .92), R, d))
    lobes.sort(key=lambda q: (q[3], -q[2]))
    wob = (noise((ph, pw), 60 * S, seed) * 1.6) * S
    for u, v, R, d in lobes:
        cx, cy, R = (W / 2 + 30 + u * W / 2) * S, base - v * S, R * S
        dd = np.hypot(xx - cx, yy - cy)
        ins = (dd < R) & (yy < base)
        C[ins] = 0; A[ins] = 1
        # tone of the lobe: light from the upper left, the floor in shade
        nx, ny = (xx - cx) / R, (yy - cy) / R
        t = .46 * nx + .50 * ny + .30 * smooth(.62 * H * S, 0, base - yy)
        T[ins] = np.clip(t, 0, 1)[ins]
        # its line: only the top of the arc, heavier at the crown, made of small bulges
        a0, a1 = math.radians(-196 + r.uniform(0, 46)), math.radians(-8 + r.uniform(-52, 14))
        if d > 0 and r.random() < .45: a1 = a0 + (a1 - a0) * r.uniform(.35, .7)   # inside, half a line says enough
        m = max(24, int(R * (a1 - a0) / 3)); a = np.linspace(a0, a1, m)
        bul = 1 + .035 * np.abs(np.sin(a * r.uniform(2.2, 3.6) + r.random() * 6))
        t = np.linspace(0, 1, m); w = np.sin(np.pi * np.clip(t, .04, .96))**.6 * (1.45 if d == 0 else .85) * (.75 + .5 * t) * S
        x, y = cx + np.cos(a) * R * bul, cy + np.sin(a) * R * bul
        ok = y < base - 1.5 * S
        if ok.sum() > 5: stroke(C, x[ok].astype(float), y[ok].astype(float), w[ok].astype(float), int(ok.sum()), 1.)
    lab = (A > 0).astype(np.int32)
    if night: T = np.clip(.62 - T, 0, 1) * .9
    else: T = np.clip(T * 1.05 - .05, 0, 1)
    T = cv2.GaussianBlur(T, (0, 0), 1.2 * S)
    hatch(C, T, lab, 1, math.radians(-3), 4.0 * S, .50 if night else .62, .95, .4, 1.0, S, wob, seed, 14 * S, 70 * S)
    hatch(C, T, lab, 1, math.radians(-52), 3.6 * S, .30 if not night else .8, .84, .35, .85, S, wob, seed + 1, 8 * S, 26 * S)
    # the floor runs out in long loose lines on both sides
    for i in range(int(W / 26)):
        u = r.uniform(-1, 1); l = W * r.uniform(.05, .20) * S; x0 = (W / 2 + 30 + u * W * .47) * S - l / 2; y0 = base + r.uniform(-3, 7) * S
        m = 24; t = np.linspace(0, 1, m)
        stroke(C, x0 + l * t, y0 + np.sin(t * 3 + i) * .8 * S, np.sin(np.pi * np.clip(t, .05, .95)) * r.uniform(.5, 1.1) * S, m, 1.)
    A = np.maximum(cv2.GaussianBlur(A, (0, 0), .4 * S), C)
    return np.clip(C, 0, 1), A


if __name__ == "__main__":
    out, K = sys.argv[1], int((sys.argv[2:] or [1])[0])
    for k in range(4):
        for night in (0, 1):
            C, A = cloud(k, 2 * K, night)
            h, w = (n // 2 for n in C.shape)
            C, A = (cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA) for q in (C, A))
            c = np.clip(C / np.maximum(A, 1e-4), 0, 1); v = 18 + 237 * c if night else 255 - 237 * c
            Image.fromarray(np.dstack([v.round().astype(np.uint8), (A * 255).round().astype(np.uint8)]), "LA").save(f"{out}/cloud{k}-{'night' if night else 'day'}.png")
