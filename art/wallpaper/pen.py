"""Draws the scene with a pen: every line is a stroke with a start, a taper and an end.

    python pen.py <scene.npz> <out.png> [--night 1] [--seed 3]

Day is ink on paper. Night is scratchboard: the same hand, scraping white out of black.
"""
import math, sys
import cv2, numpy as np
from numba import njit, prange
from PIL import Image
from scipy import ndimage as nd

GRASS, PATH, LEAF, BARK, WALL, ROOF, MARK, METAL, GLASS, FAR = range(1, 11)


def noise(shape, cell, seed):
    r = np.random.default_rng(seed)
    g = r.standard_normal((int(shape[0] / cell) + 4, int(shape[1] / cell) + 4)).astype(np.float32)
    return cv2.resize(g, (shape[1] + int(2 * cell), shape[0] + int(2 * cell)), interpolation=cv2.INTER_CUBIC)[:shape[0], :shape[1]]


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


@njit(cache=True)
def dab(C, x, y, r, a):
    """One soft-edged dot of ink. Strokes are rows of these."""
    H, W = C.shape
    R = int(r + 1.5)
    ix, iy = int(x), int(y)
    for j in range(max(0, iy - R), min(H, iy + R + 1)):
        for i in range(max(0, ix - R), min(W, ix + R + 1)):
            d = r + .5 - math.hypot(i + .5 - x, j + .5 - y)
            if d > 0:
                v = (1.0 if d > 1 else d) * a
                if v > C[j, i]: C[j, i] = v


@njit(cache=True)
def stroke(C, xs, ys, ws, n, a):
    for k in range(n - 1):
        d = math.hypot(xs[k+1] - xs[k], ys[k+1] - ys[k])
        m = max(1, int(d / .7))
        for q in range(m):
            t = q / m
            dab(C, xs[k] + (xs[k+1] - xs[k]) * t, ys[k] + (ys[k+1] - ys[k]) * t, (ws[k] + (ws[k+1] - ws[k]) * t) * .5, a)


@njit(cache=True)
def hatch(C, T, lab, want, th, pitch, t0, t1, w0, w1, S, wob, seed, lo, hi):
    """Parallel strokes across every place labelled `want` whose tone passes the threshold of that line."""
    np.random.seed(seed)
    H, W = T.shape
    c, s = math.cos(th), math.sin(th)
    corners = [(0., 0.), (W * 1., 0.), (0., H * 1.), (W * 1., H * 1.)]
    us = [x * c + y * s for x, y in corners]; vs = [-x * s + y * c for x, y in corners]
    k = 0
    bx, by, bw = np.zeros(4096), np.zeros(4096), np.zeros(4096)
    st = 1.5 * S
    v = min(vs)
    while v < max(vs):
        v += pitch * (1 + .22 * (np.random.random() - .5))
        k += 1
        # every second line waits for a darker tone, every fourth is first to be drawn
        thr = t0 if k % 4 == 0 else t0 + (t1 - t0) * (.34 if k % 4 == 2 else .72)
        n, lift, left = 0, 0, lo + (hi - lo) * np.random.random()
        u = min(us)
        press = .8 + .4 * np.random.random()
        while True:
            x, y = u * c - v * s, u * s + v * c
            ix, iy = int(x), int(y)
            on = False
            if 0 <= ix < W and 0 <= iy < H and u < max(us):
                q = wob[iy, ix]
                x += -s * q; y += c * q
                jx, jy = int(x), int(y)
                if 0 <= jx < W and 0 <= jy < H and lab[jy, jx] == want and T[jy, jx] > thr and lift <= 0:
                    on = True
            if on and n < 4090 and left > 0:
                bx[n], by[n], bw[n] = x, y, (w0 + (w1 - w0) * min(1., max(0., (T[jy, jx] - t0) / (1.02 - t0)))) * press * S
                n += 1; left -= st
            else:
                if n >= 4:
                    # taper: a quick start, a long lift
                    for q2 in range(n):
                        e = min(1., (q2 + 1) / 3.) * min(1., (n - q2) / (2. + n * .28))
                        bw[q2] = max(.28 * S, bw[q2] * (.35 + .65 * e))
                    stroke(C, bx, by, bw, n, 1.)
                if n > 0 and left <= 0:
                    lift = 1 + int(2 * np.random.random())
                if n > 0:
                    left = lo + (hi - lo) * np.random.random(); press = .8 + .4 * np.random.random()
                n = 0; lift -= 1
            u += st
            if u >= max(us): break


@njit(cache=True)
def scallops(C, px, py, ang, size, wid, S, seed):
    """Leaves: a run of small loops, the mark everyone makes for a tree."""
    np.random.seed(seed)
    xs, ys, ws = np.zeros(64), np.zeros(64), np.zeros(64)
    for i in range(len(px)):
        a, z = ang[i], size[i]
        c, s = math.cos(a), math.sin(a)
        n, m = 0, 2 + int(3 * np.random.random())
        x0 = -m * z * .5
        for b in range(m):
            z2 = z * (.7 + .6 * np.random.random()); h = z2 * (.45 + .35 * np.random.random())
            for q in range(8):
                t = math.pi * q / 7
                X = x0 + z2 * .5 * (1 - math.cos(t)); Y = -h * math.sin(t)
                xs[n], ys[n] = px[i] + X * c - Y * s, py[i] + X * s + Y * c
                ws[n] = wid[i] * S * (.55 + .6 * math.sin(t)); n += 1
            x0 += z2 * .92
        stroke(C, xs, ys, ws, n, 1.)


@njit(cache=True)
def blades(C, px, py, L, wid, lean, seed):
    """Grass: a few quick flicks from one root."""
    np.random.seed(seed)
    xs, ys, ws = np.zeros(8), np.zeros(8), np.zeros(8)
    for i in range(len(px)):
        for b in range(2 + int(4 * np.random.random())):
            a = lean + (np.random.random() - .5) * 1.5
            l = L[i] * (.5 + .7 * np.random.random()); r = (np.random.random() - .5) * L[i] * .7
            for q in range(6):
                t = q / 5
                xs[q] = px[i] + r + math.sin(a) * l * t + math.sin(a) * l * .35 * t * t
                ys[q] = py[i] - l * t * math.cos(a * .7)
                ws[q] = wid[i] * (1.15 - .95 * t)
            stroke(C, xs, ys, ws, 6, 1.)


def level(phi, w, S):
    """Lines where a field crosses whole numbers. `w` in px, already varied by the hand."""
    f = np.abs(((phi + .5) % 1) - .5)
    gy, gx = np.gradient(phi)
    g = np.hypot(gx, gy)
    bad = g > .34
    return np.clip(w * S / 2 - f / np.maximum(g, 1e-6) + .5, 0, 1) * (w > .12) * ~bad


def cut(P, N, ids, depth):
    """Where a pen would go round something: a change of thing, a jump in depth, a fold."""
    sil, crease = np.zeros(ids.shape, bool), np.zeros(ids.shape, bool)
    for ax in (0, 1):
        q = np.roll(ids, 1, ax); dq = np.roll(depth, 1, ax)
        rel = np.abs(dq - depth) / np.maximum(np.minimum(dq, depth), 1)
        sil |= (q != ids) & ((rel > .004) | (q == 0) | (ids == 0))
        sil |= (q == ids) & (rel > .045)
        crease |= (q == ids) & (rel < .045) & ((np.roll(N, 1, ax) * N).sum(-1) < .72)
        crease |= (q != ids) & (rel <= .004)
    return sil, crease


def line(mask, w, S):
    far = cv2.GaussianBlur(cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, 5), (0, 0), .45 * S)
    return np.clip(w * S / 2 - far + .6, 0, 1) * (w > .05)


def r_(a, b):
    return (math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1


def path_x(y):
    return 4.5 + 9.0 * np.sin((y - 22) / 24.0) + np.maximum(0, y - 70) * .05


def draw(d, seed=3, night=False, k_path=1.0):
    P, N, ids, m = d["P"], d["N"].astype(np.float32), d["ids"].astype(np.int32), d["mat"].astype(np.int32)
    H, W = ids.shape
    css = 1440 if W > H else 430
    S = W / css                         # working px for one px as shown
    land = ids > 0
    L = cv2.resize(d["light"], (W, H), interpolation=cv2.INTER_CUBIC)
    dist = np.where(land, P[..., 1], 1e5)
    L = np.clip(L / np.percentile(L[land & (dist < 1000)], 97), 0, 1)
    haze = smooth(500, 3200, dist)     # far things are paler and drawn finer
    vg = np.array([0, .06, 0, .16, .34, .05, .26, .10, .80, .20, .22], np.float32)[m]   # what each material adds of its own dark
    T = np.clip((1 - L) * 1.12 + vg - .10, 0, 1)
    T = np.where((m == LEAF) & (dist < 260), np.clip((T - .20) * 1.42, 0, 1) + np.where(dist > 65, .10, 0), T)   # near crowns keep real light and real dark
    T = T * (1 - .50 * haze)
    if night:
        # scratchboard: what gets drawn is the light, not the shade
        G = np.clip(L * .92, 0, 1) ** 1.5 + .05
        for lx, ly, lz in d["lamps"]:           # each lamp throws a pool on whatever is round it
            q = P - np.array([lx, ly, lz], np.float32); r2 = (q * q).sum(-1); r1 = np.sqrt(r2) + 1e-3
            face = np.clip(-(q * N).sum(-1) / r1, 0, 1)
            G = np.maximum(G * 1.0, np.clip(face * 34 / (r2 + 4.5), 0, 1) ** .8)
        k = np.array([0, .46, .74, .74, .60, .40, .66, 1.05, .60, .42, .30], np.float32)[m]
        G = np.where(m == MARK, np.maximum(G, .62 * smooth(150, 0, P[..., 2]) * (.55 + .45 * np.clip(N[..., 0] + .3, 0, 1))), G)   # the old ones are floodlit from below
        T = np.clip(G * k, 0, 1) * (1 - .25 * haze)
    T[~land] = 0
    C = np.zeros((H, W), np.float32)
    wob = (noise((H, W), 70 * S, seed) * 1.5 + noise((H, W), 22 * S, seed + 1) * .5) * S
    hand = 1 + noise((H, W), 30 * S, seed + 2) * .22 + noise((H, W), 7 * S, seed + 3) * .12

    # the path, laid on the hill
    onp = (m == GRASS) & (dist < 200) & (np.abs(P[..., 0] - path_x(dist) * k_path) < 1.25)
    m = np.where(onp, PATH, m)
    T = np.where(m == PATH, np.clip(T - .06, 0, 1), T)

    # --- shade, as strokes
    lab = m.astype(np.int32)
    ground = np.isin(m, (GRASS, PATH))
    lab[ground] = GRASS
    Tb = cv2.GaussianBlur(T, (0, 0), 1.6 * S); Tb = np.where(land, Tb, 0).astype(np.float32)
    R = math.radians
    near = dist < 260
    leaf = m == LEAF
    lab[leaf & near] = 21; lab[leaf & ~near] = 22
    left = N[..., 0] < -.12
    wall = np.isin(m, (WALL,)); lab[wall] = np.where(left, 23, 24)[wall]
    p, sd = 3.5 * S, seed * 100
    hatch(C, Tb, lab, GRASS, R(-9), p, .24, .74, .55, 1.25, S, wob, sd + 1, 40 * S, 150 * S)
    hatch(C, Tb, lab, GRASS, R(-38), p * 1.1, .60, .98, .5, 1.0, S, wob, sd + 2, 26 * S, 90 * S)
    hatch(C, Tb, lab, 21, R(-52), p * .92, .30, .72, .55, 1.35, S, wob, sd + 3, 12 * S, 46 * S)
    hatch(C, Tb, lab, 21, R(-14), p, .60, .90, .55, 1.3, S, wob, sd + 4, 12 * S, 40 * S)
    hatch(C, Tb, lab, 22, R(-52), p * .72, .28, .66, .5, 1.05, S, wob, sd + 5, 8 * S, 24 * S)
    hatch(C, Tb, lab, 22, R(20), p * .8, .55, .9, .5, .95, S, wob, sd + 6, 7 * S, 20 * S)
    hatch(C, Tb, lab, BARK, R(82), p * .8, .16, .62, .6, 1.5, S, wob * 1.4, sd + 7, 20 * S, 80 * S)
    hatch(C, Tb, lab, BARK, R(-30), p * .8, .50, .85, .6, 1.3, S, wob, sd + 8, 8 * S, 26 * S)
    hatch(C, Tb, lab, 23, R(90), p * .74, .20, .62, .45, .9, S, wob * .4, sd + 9, 20 * S, 60 * S)
    hatch(C, Tb, lab, 24, R(-45), p * .74, .20, .62, .45, .95, S, wob * .5, sd + 10, 14 * S, 50 * S)
    hatch(C, Tb, lab, ROOF, R(62), p * .74, .34, .74, .45, .9, S, wob * .5, sd + 11, 10 * S, 36 * S)
    hatch(C, Tb, lab, MARK, R(90), p * .66, .22, .66, .5, 1.05, S, wob * .3, sd + 12, 16 * S, 60 * S)
    hatch(C, Tb, lab, MARK, R(-40), p * .74, .52, .85, .45, .9, S, wob * .3, sd + 13, 10 * S, 34 * S)
    hatch(C, Tb, lab, METAL, R(-50), p * .7, .30, .7, .5, 1.0, S, wob * .3, sd + 14, 8 * S, 30 * S)
    hatch(C, Tb, lab, GLASS, R(-62), p * .74, .26, .74, .45, .95, S, wob * .4, sd + 15, 24 * S, 90 * S)
    hatch(C, Tb, lab, FAR, R(-14), p * .8, .10, .6, .3, .5, S, wob * .8, sd + 16, 30 * S, 120 * S)


    # glass towers are read by their floors, brick ones by their windows
    z = P[..., 2]
    fl = level(z / 9.0, np.where((m == GLASS) & (dist > 400), .62 * hand, 0), S); C = np.maximum(C, fl)
    along = P[..., 0] * -N[..., 1] + P[..., 1] * N[..., 0]
    vert = np.abs(N[..., 2]) < .3
    for sel, uw, zw in (((m == WALL) & vert & (dist < 1500) & (z < 12.5), 3.4, 4.0), ((m == WALL) & vert & (dist >= 1500), 7.5, 8.0), *([((m == GLASS) & vert & (dist > 400), 8.0, 9.0)] if night else []), ((m == MARK) & vert & (dist > 1000) & (z < 32) & (dist < 1790) & (dist > 1600), 6.0, 11.0)):
        fu, fz = (along / uw) % 1, (z / zw) % 1
        q = sel & (fu > .32) & (fu < .66) & (fz > .30) & (fz < .74)
        if night:   # somebody is still up
            cell = np.floor(along / uw) * 12.9898 + np.floor(z / zw) * 78.233 + ids * 3.7
            q &= (np.sin(cell) * 43758.5453) % 1 < (.20 if zw == 9.0 else .30 if zw > 5 else .42)
        C = np.maximum(C, cv2.GaussianBlur(q.astype(np.float32), (0, 0), .28 * S) * (1.25 if night else .92))

    # solid black, only where no light gets in
    core = np.zeros_like(Tb) if night else cv2.GaussianBlur(Tb, (0, 0), 1.2 * S) + noise((H, W), 4 * S, seed + 20) * .05
    C = np.maximum(C, np.where(leaf & (dist < 420), smooth(.888, .902, core), 0))
    C = np.maximum(C, np.where(m == METAL, smooth(.60, .72, core), 0) * (dist < 300))

    # --- outlines
    depth = np.where(land, dist, 9e4)
    names = list(d["names"]); thin = np.isin(ids, [names.index(n) + 1 for n in names if n.startswith("eye-spokes")])
    C = np.maximum(C, thin * .62)
    sil, crease = cut(P, N, np.where(thin, 0, ids), np.where(thin, 9e4, depth))
    crease &= land & ~thin & ~np.isin(m, (GRASS, PATH, LEAF))
    sil &= ~thin
    leafy = cv2.dilate((m == LEAF).astype(np.uint8), np.ones((3, 3))) > 0
    base = np.where(dist < 150, 1.5, np.where(dist < 700, 1.05, .95 - .30 * haze))
    base = cv2.erode(np.where(land, base, 9).astype(np.float32), np.ones((int(3 * S) | 1,) * 2))
    base = np.where(base > 8, 0, base)
    shade = cv2.GaussianBlur(cv2.dilate(Tb, np.ones((int(5 * S) | 1,) * 2)), (0, 0), 3 * S)
    w = base * (.62 + .75 * shade) * hand * (.78 if night else 1)
    w = np.where(leafy, w * smooth(.12, .7, shade + noise((H, W), 9 * S, seed + 5) * .18) * .82, w)  # a crown's lit edge breaks up
    C = np.maximum(C, line(sil, w, S))
    C = np.maximum(C, line(crease, w * .62, S))
    # the edge of the path, a loose double line
    onp = cv2.GaussianBlur(onp.astype(np.float32), (0, 0), 1.6 * S) > .5
    e = cv2.morphologyEx(onp.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    e &= (dist < 190)
    C = np.maximum(C, line(e, 1.15 * hand * np.clip(70 / dist, .55, 1.1) * smooth(-1.5, -.9, noise((H, W), 26 * S, seed + 6)), S))

    # --- leaves
    r = np.random.default_rng(seed)
    def scatter(mask, prob):
        yy, xx = np.nonzero(mask & (r.random((H, W), dtype=np.float32) < prob))
        return xx.astype(np.float64), yy.astype(np.float64)
    Ts = cv2.GaussianBlur(Tb, (0, 0), 2 * S)
    for sel, size, wid, dens in ((leaf & (dist < 70), 5.6, 1.05, .0130), (leaf & (dist >= 70) & (dist < 125), 4.2, .95, .017), (leaf & (dist >= 125) & (dist < 260), 3.3, .8, .020), (leaf & (dist >= 260), 2.3, .65, .028)):
        x, y = scatter(sel, (dens * (.12 + 1.5 * smooth(.12, .5, Ts)) * (1 - .55 * smooth(.6, .95, Ts))) / S / S * 1.0)
        if not len(x): continue
        nx, nz = N[y.astype(int), x.astype(int), 0], N[y.astype(int), x.astype(int), 2]
        a = np.arctan2(nx, np.maximum(nz, -.2) + .35) + r.normal(0, .45, len(x))
        scallops(C, x, y, a.astype(np.float64), (size * S * r.uniform(.7, 1.25, len(x))).astype(np.float64), (wid * r.uniform(.8, 1.2, len(x))).astype(np.float64), S, seed)

    # --- grass
    clump = smooth(.1, 1.3, noise((H, W), 34 * S, seed + 8) + .35 * noise((H, W), 9 * S, seed + 9))
    edge = cv2.GaussianBlur(e.astype(np.float32), (0, 0), 3.5 * S) * 9
    g = (m == GRASS) & (dist < 175)
    x, y = scatter(g, np.clip(.0016 * clump + .0045 * edge + .0010 * smooth(.3, .6, Ts), 0, 1) / S / S * np.clip(dist / 45, .5, 3.2))
    dd = dist[y.astype(int), x.astype(int)]
    blades(C, x, y, (np.clip(430 / dd, 2.4, 12) * S * r.uniform(.6, 1.3, len(x))).astype(np.float64), (np.clip(46 / dd, .5, 1.1) * S).astype(np.float64), .12, seed)

    if night:
        gl = np.isin(ids, [names.index(n) + 1 for n in names if n.startswith("lamp-glass")])
        C = np.where(gl, 1, C); C = np.clip(C, 0, 1)
        # the glow round each lamp: short scrapes that all point at it
        for i in range(1, ids.max() + 1):
            if not names[i - 1].startswith("lamp-glass"): continue
            yy, xx = np.nonzero(ids == i)
            if not len(xx): continue
            cx, cy, r0 = xx.mean(), yy.mean(), (np.ptp(yy) + 1) * .5
            n = 46; near_k = max(.45, min(1, r0 / (14 * S)))
            for q in range(n):
                a = 2 * math.pi * (q + r_(q, i) * .5) / n
                for a0, a1 in ((1.45, 1.75 + .7 * r_(q, i + 9)), (2.5 + .3 * r_(q, 3), 2.9 + 1.5 * r_(q, 5) * (q % 2)), (4.4, 4.6 + 1.3 * r_(q, 7) * (q % 3 == 0))):
                    if a1 - a0 < .28: continue
                    t = np.linspace(a0, a1, 6) * r0 * 1.15
                    stroke(C, cx + np.cos(a) * t, cy + np.sin(a) * t, np.linspace(1.25, .35, 6) * S * near_k, 6, 1.)

    # nothing drawn stays quite straight
    dx = (noise((H, W), 46 * S, seed + 11) * .55 + noise((H, W), 13 * S, seed + 12) * .20) * S
    dy = (noise((H, W), 46 * S, seed + 13) * .55 + noise((H, W), 13 * S, seed + 14) * .20) * S
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    C = cv2.remap(C, xx + dx, yy + dy, cv2.INTER_LINEAR)
    A = cv2.remap(cv2.GaussianBlur(land.astype(np.float32), (0, 0), .3 * S), xx + dx, yy + dy, cv2.INTER_LINEAR)
    # the outline sits half outside the land, so it has to be kept there too
    return C, np.maximum(A, C)


if __name__ == "__main__":
    src, out, *rest = sys.argv[1:]; o = dict(zip(rest[::2], rest[1::2]))
    d = dict(np.load(src))
    C, A = draw(d, int(o.get("--seed", 3)), o.get("--night") == "1", float(o.get("--path", 1)))
    H, W = (n // 2 for n in C.shape)
    C, A = (cv2.resize(q, (W, H), interpolation=cv2.INTER_AREA) for q in (C, A))
    k = np.clip(C / np.maximum(A, 1e-4), 0, 1)
    v = (18 + 237 * k) / 255 if o.get("--night") == "1" else 1 - k * (237 / 255)
    Image.fromarray(np.dstack([(v * 255).round().astype(np.uint8), (A * 255).round().astype(np.uint8)]), "LA").save(out)
    print(out, W, H)
