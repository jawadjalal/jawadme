"""London from Primrose Hill, as geometry. Nothing here is drawn: pen.py does the drawing.

    python scene.py <out.npz> [--view wide|tall] [--light day|dusk|night] [--w 2880]

Heights and shapes of the landmarks are modelled from their real proportions and pulled closer together, the way a
person sketching the view would. Units are metres, the camera looks along +Y.
"""
import math, random, sys, tempfile
from pathlib import Path
import bpy  # first: it brings bmesh and mathutils with it
import bmesh, numpy as np, OpenEXR
from mathutils import Matrix, Vector, noise

CLASSES = ["grass", "path", "leaf", "bark", "wall", "roof", "mark", "metal", "glass", "far"]
R = random.Random(7)
V = Vector


def mat(name):
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.8, .8, .8, 1)
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
        m.pass_index = CLASSES.index(name) + 1
    return m


class Mesh:
    """Collects boxes, lathes and blobs into one object, so a city is one mesh and not ten thousand."""
    def __init__(s): s.v, s.f, s.p, s.n = [], [], [], 0
    def add(s, v, f):
        o = len(s.v); s.v += [tuple(x) for x in v]; s.f += [tuple(i + o for i in q) for q in f]
    def box(s, x, y, z, w, d, h, rot=0, top=None):
        """top=(w,d,dx,dy): the size of the upper face, for tapers"""
        tw, td, dx, dy = top or (w, d, 0, 0)
        c, n = math.cos(rot), math.sin(rot)
        q = [(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, d/2, 0), (-w/2, d/2, 0), (dx-tw/2, dy-td/2, h), (dx+tw/2, dy-td/2, h), (dx+tw/2, dy+td/2, h), (dx-tw/2, dy+td/2, h)]
        s.add([(x + a*c - b*n, y + a*n + b*c, z + e) for a, b, e in q], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)])
    def gable(s, x, y, z, w, d, h, rot=0):
        c, n = math.cos(rot), math.sin(rot)
        q = [(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, d/2, 0), (-w/2, d/2, 0), (-w/2, 0, h), (w/2, 0, h)]
        s.add([(x + a*c - b*n, y + a*n + b*c, z + e) for a, b, e in q], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)])
    def lathe(s, x, y, z, prof, n=32, sx=1, sy=1, rot=0):
        v = [(x + r*sx*math.cos(rot + 2*math.pi*i/n), y + r*sy*math.sin(rot + 2*math.pi*i/n), z + h) for r, h in prof for i in range(n)]
        s.add(v, [(j*n + i, j*n + (i+1) % n, (j+1)*n + (i+1) % n, (j+1)*n + i) for j in range(len(prof) - 1) for i in range(n)])
    def tube(s, a, b, r0, r1=None, n=8):
        a, b = V(a), V(b); r1 = r0 if r1 is None else r1
        q = (b - a).to_track_quat("Z", "Y")
        v = [p + q @ V((r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), 0)) for p, r in ((a, r0), (b, r1)) for i in range(n)]
        s.add(v, [(i, (i+1) % n, n + (i+1) % n, n + i) for i in range(n)] + [tuple(range(n, 2*n))])
    def link(s, name, material, smooth=False):
        m = bpy.data.meshes.new(name); m.from_pydata(s.v, [], s.f); m.update()
        o = bpy.data.objects.new(name, m); m.materials.append(mat(material))
        bpy.context.scene.collection.objects.link(o)
        if smooth: m.shade_smooth()
        return o


_ico = {}
def ico(sub):
    if sub not in _ico:
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1)
        _ico[sub] = ([v.co.copy() for v in b.verts], [[v.index for v in f.verts] for f in b.faces])
    return _ico[sub]


def blob(m, c, r, sub, rough, seed, squash=.85, freq=1.0):
    v, f = ico(sub); out = []
    for p in v:
        q = p * freq + V((seed*7.1, seed*3.3, seed))
        k = 1 + rough * noise.noise(q * 1.7) + rough * .62 * noise.noise(q * 4.2) + rough * .22 * noise.noise(q * 9.5)
        out.append((c[0] + p.x*r*k, c[1] + p.y*r*k, c[2] + p.z*r*k*squash))
    m.add(out, f)


def hill(x, y):
    """Height of the ground: a broad crown you stand on, a brow about eighty metres out, then the drop to the park."""
    t = min(max((y - 62) / 175, 0), 1); s = t*t*(3 - 2*t)
    z = 1 + 55.6 * (1 - s) - max(0, min(y, 90) - 20) * .045 * (1 - s)
    z += 2.6 * math.exp(-((x + 32) / 24)**2 - ((y - 70) / 36)**2)
    z -= 2.0 * math.exp(-((x - 30) / 26)**2 - ((y - 58) / 30)**2)
    z += (noise.noise(V((x*.03, y*.03, 3))) * 1.1 + noise.noise(V((x*.11, y*.11, 9))) * .16) * (1 - s*.6)
    return z


def path_x(y):
    """The path is not geometry: pen.py lays it on the grass from the same line."""
    return 4.5 + 9.0 * math.sin((y - 22) / 24.0) + max(0, y - 70) * .05


def ground():
    ys = np.concatenate([np.linspace(8, 90, 170), np.linspace(91, 330, 120), np.linspace(340, 900, 30), np.linspace(1000, 12000, 20)])
    g = Mesh()
    nx = 170
    v = []
    for y in ys:
        half = 26 + y * .62
        for i in range(nx):
            x = -half + 2*half*i/(nx - 1); v.append((x, y, hill(x, y) if y < 330 else 1 - (1 if y > 330 else 0)))
    g.add(v, [(j*nx + i, j*nx + i + 1, (j+1)*nx + i + 1, (j+1)*nx + i) for j in range(len(ys) - 1) for i in range(nx - 1)])
    g.link("ground", "grass", True)


def tree(i, x, y, h, spread, sub=3, clumps=16, name="tree", z=None, trunk=True, seed=None):
    """One tree: a trunk that forks, and a crown of rough clumps."""
    r = random.Random(seed if seed is not None else i * 13 + 5)
    z = hill(x, y) if z is None else z
    if trunk:
        b = Mesh(); th = h * .36
        b.tube((x, y, z - .5), (x + .02*h, y, z + th), h*.036, h*.024, 12)
        for k in range(6):
            a = 2*math.pi*k/6 + r.random(); l = h * r.uniform(.24, .4)
            s0 = (x + .02*h, y, z + th*.96); e0 = (x + math.cos(a)*spread*.42, y + math.sin(a)*spread*.42, z + th + l*.7)
            b.tube(s0, e0, h*.016, h*.008, 8)
        b.link(f"{name}-bark-{i}", "bark", True)
    for k in range(clumps):
        a, u = r.random()*2*math.pi, r.random()
        # a crown is a dome: full in the middle, thinner at the top and under the skirt
        lv = r.uniform(0, 1); rad = spread * math.sqrt(max(0, 1 - (lv*1.05 - .28)**2)) * math.sqrt(u) * .8
        c = (x + rad*math.cos(a), y + rad*math.sin(a)*.8, z + h*(.40 + .50*lv))
        m = Mesh(); blob(m, c, spread * r.uniform(.30, .46), sub, .34, i*31 + k, .8, 1.25)
        m.link(f"{name}-leaf-{i}-{k}", "leaf", True)


def park():
    """The treeline between the hill and the city: near trees are their own shape, far ones close into one canopy."""
    i, y = 100, 128
    while y < 850:
        half = y * .47 + 14; x = -half; near = y < 240
        while x < half:
            jx, yy = R.uniform(-3, 3), y + R.uniform(-14, 14)
            keep = .5 if y < 150 else .94
            if R.random() < keep and (y > 235 or abs(x - path_x(yy)) > 9):
                h = (15 if y < 700 else 14) * R.uniform(.66, 1.3); s = h * R.uniform(.44, .60)
                z = hill(x + jx, yy) if yy < 330 else 0
                m = Mesh(); q = random.Random(i)
                for k in range(9 if near else 5):
                    a = q.random()*6.283; rr = s*.6*math.sqrt(q.random())
                    blob(m, (x + jx + rr*math.cos(a), yy + rr*math.sin(a), z + h*q.uniform(.26, .82)), s*q.uniform(.40, .60), 4 if near else 3 if y < 420 else 2, .36, i*7 + k, .85, 1.3)
                m.link(f"park-{i}", "leaf", True); i += 1
            x += (10 if near else 11 + y*.006) * R.uniform(.7, 1.25)
        y += 26 if near else 40 if y < 500 else 56


def city():
    """Terraces with chimneys near, blocks behind. Big flat shapes, because at this size a window is a tick."""
    walls, roofs = Mesh(), Mesh()
    y = 860
    while y < 3000:
        half = y * .46 + 40; x = -half; depth = 15 if y < 1500 else 34
        while x < half:
            if y < 1500:
                w = R.uniform(16, 46); h = R.uniform(9, 19); rot = R.choice([-.42, -.2, 0, .16, .3, .52, 1.35]) + R.uniform(-.1, .1); yy = y + R.uniform(-22, 22)
                walls.box(x + w/2, yy, 0, w, depth, h, rot); roofs.gable(x + w/2, yy, h, w*1.02, depth*1.05, R.uniform(5, 8.5), rot)
                for _ in range(int(w // 9)):
                    u = R.uniform(-w/2 + 2, w/2 - 2); walls.box(x + w/2 + u*math.cos(rot), yy + u*math.sin(rot), h + 4, 2.8, 1.7, 6.2, rot)
                if R.random() < .22:
                    t = Mesh(); q = R.randrange(9999)
                    for k in range(3): blob(t, (x + w + R.uniform(-5, 5), yy - 14 + R.uniform(-5, 5), R.uniform(7, 15)), R.uniform(5, 8), 2, .34, q + k)
                    t.link(f"street-{q}", "leaf", True)
            else:
                w = R.uniform(18, 62); h = R.choice([18, 22, 26, 30, 34, 44]) * R.uniform(.8, 1.15) * (1 if y > 1900 else .8); rot = R.uniform(-.3, .3)
                walls.box(x + w/2, y + R.uniform(-20, 20), 0, w, depth, h, rot)
                if R.random() < .5: walls.box(x + w/2 + R.uniform(-w/4, w/4), y, h, w*R.uniform(.2, .5), depth*.5, R.uniform(3, 7), rot)
            x += w + (R.uniform(0, 5) if y < 1500 else R.uniform(-6, 16))
        y += 62 if y < 1500 else 95
    walls.link("city-walls", "wall"); roofs.link("city-roofs", "roof")
    # a handful of plain towers, so the famous ones have company
    t = Mesh()
    for x, yy, w, h in ((-560, 2500, 34, 105), (-505, 2650, 26, 88), (250, 2700, 38, 128), (318, 2750, 30, 118), (395, 2620, 28, 96), (690, 2500, 36, 110), (745, 2600, 30, 132), (802, 2560, 40, 98), (-820, 2600, 34, 84), (560, 2700, 30, 90)):
        t.box(x, yy, 0, w, w*.8, h, R.uniform(-.5, .5))
    t.link("towers", "wall")


def landmarks():
    F = 1978.0  # px per unit of tan at 1440 wide, so a landmark can be put where the picture wants it
    at = lambda px, y: px * y / F
    # BT Tower
    y = 1500; m = Mesh(); x = at(-262, y)
    m.lathe(x, y, 0, [(7.4, 0), (7.4, 104), (12.5, 106), (12.5, 113), (9.0, 113.5), (9.0, 116), (13.2, 117), (13.2, 124), (9.0, 124.5), (9.0, 127), (13.2, 128), (13.2, 135), (9.5, 136), (9.5, 141), (14.2, 142), (14.2, 161), (12.2, 162), (12.2, 168), (6.0, 169), (6.0, 176), (3.2, 177), (3.2, 188), (.8, 189), (.8, 208), (0, 208)], 36)
    m.link("bt", "mark", False)
    # St Paul's
    y = 1750; m = Mesh(); x = at(66, y)
    m.box(x, y, 0, 96, 40, 34); m.box(x, y - 6, 34, 40, 30, 12)
    m.lathe(x, y, 46, [(18.5, 0), (18.5, 20), (20.5, 20.5), (20.5, 22.5), (17.2, 23), (17.2, 31), (18.2, 31.5), (17.6, 37), (15.8, 43), (12.6, 49), (8.4, 53.4), (4.4, 55.6), (4.4, 56), (3.6, 56), (3.6, 64), (4.1, 64.4), (2.6, 67.5), (.9, 70), (.9, 73), (.35, 73.2), (.35, 80), (0, 80)], 40)
    for s in (-40, 40):
        m.box(x + s, y - 14, 34, 13, 13, 17); m.lathe(x + s, y - 14, 51, [(5, 0), (5, 9), (5.6, 9.4), (4.6, 12), (2.4, 15), (1.2, 18), (.3, 24), (0, 24)], 16)
    m.gable(x, y - 20.5, 34, 34, 3, 9)
    m.link("pauls", "mark", False)
    # The Shard: eight leaning planes that never quite meet
    y = 2150; m = Mesh(); x = at(218, y); H = 296
    for k, (dx, dy, w, h, rot) in enumerate(((0, 0, 62, H, .35), (-9, -5, 50, H*.955, .35), (10, -7, 44, H*.90, .35), (3, -14, 48, H*.80, .35))):
        m.box(x + dx, y + dy, 0, w, w*.86, h, rot, (3.2, 2.2, -dx*.9, -dy*.6))
    m.link("shard", "glass", False)
    # The Gherkin, the Walkie Talkie, the Cheesegrater, Tower 42
    y = 2050; m = Mesh(); x = at(372, y)
    m.lathe(x, y, 0, [(24, 0), (27.5, 30), (28.8, 62), (28, 92), (25, 122), (19.6, 148), (12.5, 168), (5.5, 178), (0, 181)], 40); m.link("gherkin", "glass", True)
    y = 2200; m = Mesh(); x = at(462, y)
    v = []; n = 9
    for j in range(n):
        u = j/(n-1); w = 46 + 24*u**1.7; d = 34 + 12*u; h = 160*u
        v += [(x - w/2, y - d/2, h), (x + w/2, y - d/2, h), (x + w/2, y + d/2, h), (x - w/2, y + d/2, h)]
    cap = len(v)
    for k in range(9):
        a = math.pi*k/8; v += [(x - 35*math.cos(a), y - 23, 160 + 13*math.sin(a)), (x - 35*math.cos(a), y + 23, 160 + 13*math.sin(a))]
    f = [(j*4 + i, j*4 + (i+1) % 4, (j+1)*4 + (i+1) % 4, (j+1)*4 + i) for j in range(n-1) for i in range(4)]
    f += [(cap + 2*k, cap + 2*k + 2, cap + 2*k + 3, cap + 2*k + 1) for k in range(8)] + [tuple(cap + 2*k for k in range(9))]
    m.add(v, f); m.link("walkie", "glass", False)
    y = 2350; m = Mesh(); x = at(312, y)
    m.add([(x - 25, y - 22, 0), (x + 25, y - 22, 0), (x + 25, y + 22, 0), (x - 25, y + 22, 0), (x - 25, y - 22, 226), (x - 25, y + 22, 226)], [(0, 1, 2, 3), (0, 1, 4), (3, 2, 5), (1, 2, 5, 4), (0, 3, 5, 4)]); m.link("grater", "glass", False)
    y = 2350; m = Mesh(); x = at(418, y); m.box(x, y, 0, 30, 30, 183, .3); m.box(x, y, 183, 20, 20, 9, .3); m.link("t42", "glass", False)
    # The Eye
    y = 1900; m = Mesh(); x = at(-108, y); r, cz = 66, 72
    seg = 72
    for k in range(seg):
        a, b = 2*math.pi*k/seg, 2*math.pi*(k+1)/seg
        for rr, dy in ((r, -2.2), (r, 2.2), (r*.945, 0)):
            m.tube((x + rr*math.cos(a), y + dy, cz + rr*math.sin(a)), (x + rr*math.cos(b), y + dy, cz + rr*math.sin(b)), .62, None, 5)
    m.link("eye-rim", "metal", False); m = Mesh()
    for k in range(32):
        a = 2*math.pi*k/32; m.tube((x, y, cz), (x + r*.945*math.cos(a), y, cz + r*.945*math.sin(a)), .20, None, 4)
    m.lathe(x, y - 4, cz, [(0, -3.4), (3.4, -3.4), (3.4, 3.4), (0, 3.4)], 12)
    m.link("eye-spokes", "metal", False); m = Mesh()
    for k in range(32):
        a = 2*math.pi*k/32; blob(m, (x + (r + 3.2)*math.cos(a), y, cz + (r + 3.2)*math.sin(a)), 2.3, 1, 0, 0, .8)
    m.link("eye-pods", "metal", True); m = Mesh()
    m.tube((x - 24, y + 16, 0), (x, y, cz), 1.7, 1.2); m.tube((x + 24, y + 16, 0), (x, y, cz), 1.7, 1.2); m.link("eye-legs", "metal", False)
    # Big Ben
    y = 1820; m = Mesh(); x = at(-176, y)
    m.box(x, y, 0, 13, 13, 58, .2); m.box(x, y, 58, 15.5, 15.5, 15, .2); m.box(x, y, 73, 12.5, 12.5, 6, .2)
    m.box(x, y, 79, 13.5, 13.5, 9, .2, (6.5, 6.5, 0, 0)); m.box(x, y, 88, 6.5, 6.5, 4, .2); m.box(x, y, 92, 7, 7, 14, .2, (.5, .5, 0, 0))
    m.link("ben", "mark", False); m = Mesh()
    c, n = math.cos(.2), math.sin(.2)
    for ax in (0, 1):
        for k in range(20):
            a = 2*math.pi*k/20; b = 2*math.pi*(k+1)/20
            o = (lambda u, w: (x + u*c + 7.95*n, y + u*n - 7.95*c, 65.5 + w)) if ax == 0 else (lambda u, w: (x - 7.95*c + u*n, y - 7.95*n - u*c, 65.5 + w))
            m.add([o(0, 0), o(5.2*math.cos(a), 5.2*math.sin(a)), o(5.2*math.cos(b), 5.2*math.sin(b))], [(0, 1, 2)])
    m.link("ben-face", "mark", False)
    # Battersea, far right as you never see it from here, and Canary Wharf
    y = 2100; m = Mesh(); x = at(-470, y)
    m.box(x, y, 0, 96, 60, 46); 
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box(x + sx*42, y + sy*26, 0, 20, 20, 58); m.lathe(x + sx*42, y + sy*26, 58, [(5.4, 0), (4.4, 50), (5.0, 50.5), (5.0, 53), (0, 53)], 20)
    m.link("battersea", "mark", False)
    y = 2900; m = Mesh(); x = at(610, y)
    m.box(x, y, 0, 46, 46, 196, .5); m.box(x, y, 196, 46, 46, 34, .5, (1, 1, 0, 0)); m.box(x - 62, y + 40, 0, 40, 40, 178, .5); m.box(x + 64, y + 30, 0, 42, 42, 172, .5); m.link("canary", "glass", False)
    # hills beyond
    m = Mesh(); v = []; n = 160
    for i in range(n):
        xx = -4200 + 8400*i/(n-1); h = 150 + 95*noise.noise(V((xx*.0009, 4, 0))) + 22*noise.noise(V((xx*.004, 8, 0)))
        v += [(xx, 7000, -10), (xx, 7000, h)]
    m.add(v, [(2*i, 2*i + 2, 2*i + 3, 2*i + 1) for i in range(n - 1)]); m.link("downs", "far", True)


def bench(x, y, rot):
    z = hill(x, y); m = Mesh()
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, "Z")
    def slat(ax, ay, az, w, d, h, tilt=0):
        q = Mesh(); q.box(0, 0, 0, w, d, h); T = M @ Matrix.Translation((ax, ay, az)) @ Matrix.Rotation(tilt, 4, "X"); m.add([T @ V(p) for p in q.v], q.f)
    legs = m; m = Mesh()
    for k in range(4): slat(0, -.21 + k*.14, .45, 1.9, .10, .045)
    for k in range(3): slat(0, .34 + k*.035, .60 + k*.15, 1.9, .045, .11, -.22)
    m.link(f"bench-slats-{x:.0f}", "roof"); m = legs
    for s in (-.86, .86):
        slat(s, -.2, 0, .07, .07, .45); slat(s, .30, 0, .07, .07, .98, -.10); slat(s, .03, .66, .07, .52, .05); slat(s, -.2, .45, .06, .06, .22)
    m.link(f"bench-{x:.0f}", "metal")


LAMPS = []


def lamp(i, x, y, h=4.4):
    z = hill(x, y); m = Mesh(); LAMPS.append((x, y, z + h * .99))
    m.lathe(x, y, z - .1, [(.20, 0), (.20, .28), (.14, .34), (.12, .9), (.075, 1.0), (.06, h*.86), (.11, h*.87), (.11, h*.885), (.05, h*.89), (.05, h*.92), (.14, h*.93)], 14)
    m.tube((x - .34, y, z + h*.84), (x + .34, y, z + h*.84), .03)
    m.link(f"lamp-post-{i}", "metal", False); m = Mesh()
    m.lathe(x, y, z - .1, [(.12, h*.93), (.23, h*1.05), (.23, h*1.055)], 6); m.link(f"lamp-glass-{i}", "glass", False); m = Mesh()
    m.lathe(x, y, z - .1, [(.28, h*1.055), (.12, h*1.115), (.05, h*1.12), (.05, h*1.15), (0, h*1.16)], 6); m.link(f"lamp-cap-{i}", "metal", False)


LIGHTS = {"day": dict(rot=(38, 0, -52), sun=4.2, fill=.42, size=2.0), "dusk": dict(rot=(74, 0, -78), sun=4.6, fill=.26, size=1.2), "night": dict(rot=(62, 0, 118), sun=3.0, fill=.035, size=1.5)}


def build(view, light, w):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.max_bounces = 1; s.cycles.diffuse_bounces = 1; s.render.film_transparent = True
    s.view_settings.view_transform = "Raw"
    L = LIGHTS[light]
    wd = bpy.data.worlds.new("w"); wd.use_nodes = True; s.world = wd
    wd.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); wd.node_tree.nodes["Background"].inputs[1].default_value = L["fill"]
    d = bpy.data.lights.new("sun", "SUN"); d.energy = L["sun"]; d.angle = math.radians(L["size"]); o = bpy.data.objects.new("sun", d)
    o.rotation_euler = [math.radians(a) for a in L["rot"]]; s.collection.objects.link(o)
    ground(); park(); city(); landmarks()
    if view == "wide":
        tree(1, -16.6, 50, 15.2, 6.8, 5, 34); tree(2, -33, 78, 13, 6.0, 5, 22); tree(3, 35.5, 88, 12.0, 6.2, 5, 22); tree(4, 47, 108, 12, 6.2, 4, 18)
        bench(-6.6, 45, .22)
        for i, (y, side) in enumerate(((37, 2.6), (52, -2.4), (70, 2.4), (88, -2.4))): lamp(i, path_x(y) + side, y)
    else:
        tree(1, -10.5, 58, 15.5, 5.6, 5, 28); tree(3, 15, 92, 12.0, 5.6, 5, 20)
        bench(-2.6, 45, .22)
        for i, (y, side) in enumerate(((44, 2.2), (60, -2.3), (82, 2.4))): lamp(i, path_x(y)*.6 + side, y)
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o
    o.location = (0, 0, 62); o.rotation_euler = (math.radians(90), 0, 0); c.clip_end = 20000; c.sensor_fit = "HORIZONTAL"
    c.sensor_width = 36
    if view == "wide":
        W, H = w, round(w * .625); c.lens = 18 / math.tan(math.radians(20)); c.shift_y = .058
    else:
        W, H = w, round(w * 2.1); c.lens = 18 / math.tan(math.radians(9.2)); c.shift_y = .37
    s.render.resolution_x, s.render.resolution_y = W, H
    for i, ob in enumerate(x for x in bpy.data.objects if x.type == "MESH"): ob.pass_index = i + 1
    return s


def passes(s, big, samples):
    vl = bpy.context.view_layer
    s.render.resolution_percentage = 200 if big else 60
    s.cycles.samples = samples; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = not big
    s.cycles.pixel_filter_type = "BOX" if big else "BLACKMAN_HARRIS"; s.cycles.filter_width = .01 if big else 1.5
    for k in ("use_pass_position", "use_pass_normal", "use_pass_object_index", "use_pass_material_index"): setattr(vl, k, big)
    s.render.image_settings.media_type = "MULTI_LAYER_IMAGE"; s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"; s.render.image_settings.color_depth = "32"
    f = Path(tempfile.mkdtemp()) / "p.exr"; s.render.filepath = str(f); bpy.ops.render.render(write_still=True)
    return {k: v.pixels for p in OpenEXR.File(str(f), separate_channels=True).parts for k, v in p.channels.items()}


if __name__ == "__main__":
    out, *rest = sys.argv[1:]; opt = dict(zip(rest[::2], rest[1::2]))
    view, light, w = opt.get("--view", "wide"), opt.get("--light", "day"), int(opt.get("--w", 2880))
    s = build(view, light, w)
    pick = lambda d, end: next(v for k, v in d.items() if k.endswith(end))
    lit = passes(s, False, int(opt.get("--samples", 24)))
    r = dict(light=pick(lit, "Combined.G").astype(np.float32))
    if opt.get("--only") != "light":
        g = passes(s, True, 1)
        r.update(P=np.stack([pick(g, f"Position.{c}") for c in "XYZ"], -1).astype(np.float32), N=np.stack([pick(g, f"Normal.{c}") for c in "XYZ"], -1).astype(np.float16),
                 ids=pick(g, "Object Index.X").round().astype(np.uint16), mat=pick(g, "Material Index.X").round().astype(np.uint8),
                 names=np.array([o.name for o in bpy.data.objects if o.type == "MESH"]))
    np.savez(out, lamps=np.array(LAMPS, np.float32), **r)
    print("done", {k: v.shape for k, v in r.items()})
