"""The dock, modelled and then drawn with the wallpaper's pen.

    python icons.py <outdir> [name ...]

x is right, y is up, z comes towards you. The picture is 2 by 2, the tile is 1.62 across.
"""
import json, math, random, sys, tempfile
from pathlib import Path
import bpy
import bmesh, cv2, numpy as np, OpenEXR
from fontTools.pens.recordingPen import RecordingPen
from fontTools.svgLib.path import parse_path
from mathutils import Matrix, Vector
from PIL import Image
from scipy import ndimage as nd
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "wallpaper"))
from pen import hatch, line, noise, smooth, stroke  # noqa: E402

CSS = 116          # the size the pen thinks in: a dock icon under the cursor
OUT = 464          # pixels in the file
SS = 2
MARKS = json.load(open(HERE / "marks.json"))
TONES = {"white": 0.0, "grey": .30, "dark": .52, "black": 2.0}
R = random.Random(4)


def mat(t):
    m = bpy.data.materials.get(t)
    if not m:
        m = bpy.data.materials.new(t); m.use_nodes = True; m.pass_index = list(TONES).index(t) + 1
        b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.8, .8, .8, 1); b.inputs["Roughness"].default_value = 1
    return m


def add(ob, t, at=(0, 0, 0), rot=(0, 0, 0), smooth_angle=35):
    bpy.context.scene.collection.objects.link(ob); ob.data.materials.append(mat(t)); ob.location = at
    ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


def poly(rings, z, t, depth=.08, bevel=.02, at=(0, 0), rot=0, seg=3):
    """A flat shape with thickness. `rings` may hold holes."""
    c = bpy.data.curves.new("p", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"
    for r in rings:
        s = c.splines.new("POLY"); s.points.add(len(r) - 1); s.use_cyclic_u = True
        for i, (x, y) in enumerate(r): s.points[i].co = (x, y, 0, 1)
    c.extrude = max(depth / 2 - bevel, 0); c.bevel_depth = bevel; c.bevel_resolution = seg; c.offset = -bevel
    o = bpy.data.objects.new("poly", c); bpy.context.scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.materials.clear(); ob = bpy.data.objects.new("poly", me); add(ob, t, (*at, z + depth / 2), (0, 0, rot))
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(50))
    return ob


def squircle(w, h=None, n=5.0, k=96, r=None):
    h = h or w; out = []
    if r is not None:   # a rounded rectangle whose corners ease in
        for i in range(k):
            a = 2 * math.pi * (i + .5) / k; c, s = math.cos(a), math.sin(a); e = 2 / 2.6
            x, y = abs(c)**e * r * (1 if c > 0 else -1), abs(s)**e * r * (1 if s > 0 else -1)
            out.append((x + (w/2 - r) * (1 if c > 0 else -1), y + (h/2 - r) * (1 if s > 0 else -1)))
        return out
    for i in range(k):
        a = 2 * math.pi * i / k; c, s = math.cos(a), math.sin(a)
        out.append((abs(c)**(2/n) * w/2 * (1 if c >= 0 else -1), abs(s)**(2/n) * h/2 * (1 if s >= 0 else -1)))
    return out


def rect(x, y, w, h, r=.0): return [(x + a, y + b) for a, b in squircle(w, h, r=r or .001, k=48)]
def disc(x, y, r, k=64): return [(x + r*math.cos(2*math.pi*i/k), y + r*math.sin(2*math.pi*i/k)) for i in range(k)]
def tile(t="white", r=.40): return poly([squircle(1.62, 1.62, r=r, k=160)], -.16, t, .16, .035)


def solid(bm, t, at=(0, 0, 0), rot=(0, 0, 0), angle=35):
    me = bpy.data.meshes.new("s"); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob = add(bpy.data.objects.new("s", me), t, at, rot); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(angle)); return ob


def cone(r1, r2, h, t, at, rot=(0, 0, 0), seg=64):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h); return solid(bm, t, at, rot)


def ball(r, t, at, sq=(1, 1, 1), rough=0, seed=0, sub=4):
    from mathutils import noise as nz
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts:
        k = 1 + rough * (nz.cell_vector(v.co * 2.1 + Vector((seed, 0, 0)))[0] * .3 + nz.noise(v.co * 3.1 + Vector((seed, 3, 0))) * 1.0) if rough else 1
        v.co = Vector((v.co.x*sq[0], v.co.y*sq[1], v.co.z*sq[2])) * r * k
    return solid(bm, t, at, angle=22 if rough else 60)


def mark(key, z, t, size=.98, depth=.13, at=(0, 0), only=None, bevel=.018):
    """A tool's published outline, given thickness."""
    p = RecordingPen(); parse_path(MARKS[key]["d"], p); rings, cur = [], []
    def bez(*q, n=10):
        a = cur[-1]; q = [a, *q]; m = len(q) - 1
        for i in range(1, n + 1):
            u = i / n; cur.append(tuple(sum(math.comb(m, j) * (1-u)**(m-j) * u**j * q[j][k] for j in range(m + 1)) for k in (0, 1)))
    for op, a in p.value:
        if op == "moveTo":
            if len(cur) > 2: rings.append(cur)
            cur = [a[0]]
        elif op == "lineTo": cur.append(a[0])
        elif op == "curveTo": bez(*a)
        elif op == "qCurveTo":
            for i in range(len(a) - 1):
                e = a[i+1] if i == len(a) - 2 else ((a[i][0]+a[i+1][0])/2, (a[i][1]+a[i+1][1])/2); bez(a[i], e)
        elif op in ("closePath", "endPath"):
            if len(cur) > 2: rings.append(cur)
            cur = [cur[0]] if cur else []
    s = size / 24
    rs = [[((x - 12) * s + at[0], (12 - y) * s + at[1]) for x, y in r] for r in rings]
    rs = [[q for i, q in enumerate(r) if i == 0 or math.dist(q, r[i-1]) > 1e-4] for r in rs]
    rs = [r[:-1] if math.dist(r[0], r[-1]) < 1e-4 else r for r in rs]
    return poly(rs, z, t, depth, bevel)


# --- the icons

def finder():
    # A pigeon, straight on, half in the light: the oldest face on the Mac, if it had grown up in Trafalgar Square
    tile("white")
    e = squircle(1.62, 1.62, r=.40, k=160)
    prof = [(.10, .81), (.05, .60), (-.02, .44), (-.10, .32), (-.15, .22), (-.14, .13), (-.10, .08), (-.22, .02), (-.35, -.07), (-.42, -.15), (-.36, -.17), (-.22, -.15), (-.08, -.15), (-.02, -.20), (.02, -.32), (.02, -.46), (-.01, -.62), (-.06, -.81)]
    # smooth the profile
    P = np.array(prof); u = np.linspace(0, len(P) - 1, 90)
    P = np.stack([nd.map_coordinates(P[:, i], [u], order=2, mode="nearest") for i in (0, 1)], 1)
    right = [(x, y) for x, y in e if x > 0]; right.sort(key=lambda q: math.atan2(q[1], q[0]))
    poly([[tuple(q) for q in P] + right], .001, "black", .05, .008)
    poly([disc(-.40, .30, .145), disc(-.40, .30, .095)], 0, "black", .05, .01); poly([disc(-.40, .30, .052)], 0, "black", .05, .01)
    poly([disc(.40, .30, .145), disc(.40, .30, .095)], .05, "white", .05, .01); poly([disc(.40, .30, .052)], .05, "white", .05, .01)
    # neck feathers: three ticks a side
    for sx, z, t in ((-1, 0, "black"), (1, .05, "white")):
        for k, (x, y) in enumerate(((.44, -.42), (.30, -.56), (.52, -.60))):
            a = [(x + .10*math.cos(q), y - .055*math.sin(q)) for q in np.linspace(.15, math.pi - .15, 14)]
            poly([[(sx*p, q) for p, q in a] + [(sx*p, q - .034) for p, q in reversed(a)]], z, t, .04, .006)


def notes():
    tile("white"); top = [(x, y) for x, y in squircle(1.62, 1.62, r=.40, k=160) if y > .42]
    top.sort(key=lambda q: -math.atan2(q[1] - .42, q[0])); poly([top], .001, "black", .07, .012)
    for k in range(4): poly([rect(0, .20 - k*.225, 1.28, .016)], 0, "dark", .012, .002)
    m = .035
    for x0, x1, y in ((-.62, .22, .235), (-.62, -.05, .01)):    # something already written
        xs = np.linspace(x0, x1, 60); ys = y + .045*np.sin(xs*46 + 2*np.sin(xs*17)) + .02
        poly([list(zip(xs, ys + m*.5)) + list(zip(xs[::-1], ys[::-1] - m*.5))], 0, "black", .02, .003)
    # the pencil
    a = 48; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); at = lambda d, z=.15: (.05 + c*d, -.42 + s*d, z)
    cone(.105, .105, .66, "white", at(.62), (90, 0, a - 90 + 0), 6).rotation_euler = Vector((c, s, 0)).to_track_quat("Z", "Y").to_euler()
    q = Vector((c, s, 0)).to_track_quat("Z", "Y").to_euler()
    for d, r1, r2, h, t in ((.165, .018, .105, .25, "white"), (.035, .0, .022, .055, "black"), (.98, .110, .110, .07, "dark"), (1.07, .098, .098, .12, "grey")): cone(r1, r2, h, t, at(d), seg=6 if t == "white" else 32).rotation_euler = q


def photos():
    tile("white")
    for rot, x, y, z in ((14, .10, .05, 0), (-9, -.09, .03, .06)): poly([rect(0, 0, .98, 1.10, .03)], z, "white", .05, .008, (x, y), rot)
    r = 2; poly([rect(0, 0, 1.0, 1.14, .03)], .13, "white", .06, .008, (0, -.02), r); poly([rect(0, .07, .84, .84, .01)], .185, "black", .012, .002, (0, -.02), r)
    poly([disc(.19, .27, .105)], .195, "white", .02, .004, (0, -.02), r)
    h = [(-.42, -.35), (.42, -.35), (.42, -.10), (.30, .0), (.20, -.07), (-.06, .22), (-.24, .0), (-.32, .07), (-.42, -.03)]
    poly([h], .195, "white", .03, .004, (0, -.02), r)
    poly([[(-.06, .22), (.20, -.07), (.08, -.35), (-.10, -.35), (-.02, -.12), (-.10, .0)]], .222, "grey", .01, .001, (0, -.02), r)


def compass():
    tile("white"); poly([disc(0, 0, .67, 96), disc(0, 0, .585, 96)], 0, "black", .10, .02)
    for k in range(48):
        a = 2*math.pi*k/48; l = .085 if k % 12 == 0 else .05 if k % 4 == 0 else .03; r0 = .555
        c, s = math.cos(a), math.sin(a); w = .013 if k % 4 == 0 else .007
        poly([[(c*r0 - s*w, s*r0 + c*w), (c*(r0-l) - s*w, s*(r0-l) + c*w), (c*(r0-l) + s*w, s*(r0-l) - c*w), (c*r0 + s*w, s*r0 - c*w)]], 0, "black", .012, .001)
    a = math.radians(52); c, s = math.cos(a), math.sin(a); L, W = .50, .115
    f = lambda u, v: (c*u - s*v, s*u + c*v)
    poly([[f(L, 0), f(0, W), f(0, -W)]], .06, "black", .06, .012); poly([[f(-L, 0), f(0, -W), f(0, W)]], .06, "white", .06, .012)
    poly([disc(0, 0, .045)], .12, "white", .05, .01)


def messages():
    tile("black"); b = squircle(1.16, .90, n=2.35, k=110); b = [(x, y + .09) for x, y in b]
    # open the oval at the lower left and pull a tail out of it
    i0 = min(range(len(b)), key=lambda i: math.dist(b[i], (-.40, -.26))); i1 = min(range(len(b)), key=lambda i: math.dist(b[i], (-.12, -.36)))
    lo, hi = sorted((i0, i1)); b = b[:lo] + [b[lo], (-.38, -.42), (-.46, -.54), (-.27, -.47), b[hi]] + b[hi:]
    poly([b], 0, "white", .20, .06, seg=5)
    for x in (-.27, 0, .27): poly([disc(x, .09, .072)], .20, "black", .03, .008)


def calendar():
    tile("white"); top = [(x, y) for x, y in squircle(1.62, 1.62, r=.40, k=160) if y > .36]
    top.sort(key=lambda q: -math.atan2(q[1] - .36, q[0])); poly([top], .001, "black", .07, .012)
    poly([[(.34, -.81), (.81, -.34), (.40, -.40)]], .02, "white", .05, .012)   # the page is already lifting


def claude(): tile("black"); mark("claude", 0, "white", 1.12, .16, bevel=.022)
def blender(): tile("white"); mark("blender", 0, "black", 1.16, .14)


def figma():
    tile("black"); r = .205; y = [.41, 0, -.41]
    left = lambda cy: [(0, cy + r)] + [(-r + r*math.cos(a), cy + r*math.sin(a)) for a in np.linspace(math.pi/2, 3*math.pi/2, 28)] + [(0, cy - r)]
    poly([[(x - .0, q) for x, q in left(y[0])]], 0, "white", .16, .03); poly([left(y[1])], 0, "grey", .16, .03)
    leaf = [(0, y[2] + r), (-r, y[2] + r)] + [(-r + r*math.cos(a), y[2] + r*math.sin(a)) for a in np.linspace(math.pi/2, 2*math.pi, 40)]; poly([leaf], 0, "white", .16, .03)
    poly([[(-x, q) for x, q in reversed(left(y[0]))]], 0, "dark", .16, .03); poly([disc(r, y[1], r)], 0, "white", .16, .03)


def tools():
    tile("white")
    poly([rect(0, -.20, 1.24, .74, .07)], 0, "white", .34, .03); poly([rect(0, .13, 1.30, .17, .05)], .02, "black", .38, .025)
    poly([[(-.36, .20), (-.36, .42), (-.28, .52), (.28, .52), (.36, .42), (.36, .20), (.25, .20), (.25, .38), (.21, .41), (-.21, .41), (-.25, .38), (-.25, .20)]], .08, "grey", .15, .03)
    for x in (-.40, .40): poly([rect(x, .01, .15, .22, .02)], .36, "white", .06, .012)
    poly([rect(0, -.27, .62, .20, .03)], .34, "white", .015, .003)
    for x in (-.18, 0, .18): poly([disc(x, -.27, .035)], .35, "black", .02, .003)


def booth():
    tile("black"); poly([rect(0, -.06, 1.30, .84, .13)], 0, "white", .16, .035); poly([[(-.27, .30), (-.19, .50), (.19, .50), (.27, .30)]], 0, "white", .14, .025)
    poly([disc(0, -.07, .345, 80), disc(0, -.07, .27, 80)], .16, "black", .10, .02); poly([disc(0, -.07, .265, 80)], .14, "dark", .05, .01)
    poly([disc(0, -.07, .15, 64)], .18, "black", .04, .008); poly([disc(-.06, 0, .05)], .22, "white", .01, .002)
    poly([disc(.49, .20, .06)], .16, "black", .04, .01); poly([rect(-.48, .20, .17, .07, .02)], .16, "grey", .03, .008)


def settings():
    tile("white")
    def gear(n, r, hole, at, rot, t, z, d):
        p = []
        for i in range(n):
            for da, rr in ((-.30, r), (-.17, r*1.20), (.17, r*1.20), (.30, r)): a = 2*math.pi*(i + da)/n; p.append((rr*math.cos(a), rr*math.sin(a)))
        poly([p, disc(0, 0, hole, 48)], z, t, d, .02, at, rot)
    gear(12, .52, .36, (0, 0), 8, "black", 0, .14)
    for k in range(3):
        a = math.radians(90 + 120*k); c, s = math.cos(a), math.sin(a); w = .055
        poly([[(c*.10 - s*w, s*.10 + c*w), (c*.38 - s*w, s*.38 + c*w), (c*.38 + s*w, s*.38 - c*w), (c*.10 + s*w, s*.10 - c*w)]], .01, "black", .10, .015)
    poly([disc(0, 0, .15), disc(0, 0, .065)], .02, "black", .14, .02)


def blog():
    # a nib, straight down, with the line it has just drawn
    tile("black")
    half = [(0, -.50), (.035, -.40), (.10, -.24), (.21, -.06), (.265, .08), (.245, .20), (.19, .30)]
    P = np.array(half); u = np.linspace(0, len(P) - 1, 50); P = np.stack([nd.map_coordinates(P[:, i], [u], order=2, mode="nearest") for i in (0, 1)], 1)
    ring = [(x, y + .04) for x, y in P] + [(-x, y + .04) for x, y in P[::-1][:-1]]
    poly([ring], .02, "white", .13, .035)
    poly([disc(0, .06, .058)], .15, "black", .02, .004); poly([rect(0, -.21, .017, .50)], .15, "black", .012, .002)
    poly([rect(0, .40, .46, .13, .03)], .03, "grey", .20, .035); poly([rect(0, .62, .40, .37, .03)], .02, "white", .20, .05)
    xs = np.linspace(-.56, .0, 80); ys = -.52 + .05*np.sin(xs*21) * np.clip((-xs) * 5, 0, 1); m = .026
    poly([list(zip(xs, ys + m)) + list(zip(xs[::-1], ys[::-1] - m))], 0, "white", .03, .006)


def film():
    # a clapperboard, open
    tile("black"); poly([rect(0, -.20, 1.16, .74, .06)], 0, "white", .14, .025)
    for k in range(2): poly([rect(-.12 if k else 0, -.20 - k*.17, .66 if k else .90, .035)], .14, "dark", .012, .002)
    def stick(at, rot, z):
        poly([rect(0, 0, 1.16, .19, .03)], z, "white", .10, .02, at, rot); c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        for k in range(4):
            x = -.42 + k*.29; q = [(x - .02, -.093), (x + .11, -.093), (x + .19, .093), (x + .06, .093)]
            poly([[(c*a - s*b + at[0], s*a + c*b + at[1]) for a, b in q]], z + .10, "black", .012, .002)
    stick((0, .235), 0, .02); stick((.045, .505), 15, .04); poly([disc(-.49, .30, .045)], .15, "black", .04, .008)


def trash(full=True):
    H, r0, r1 = 1.22, .47, .62; bm = bmesh.new(); top, bot = .55, -.70
    def tube(a, b, r):
        d = Vector(b) - Vector(a); q = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((Vector(a) + Vector(b))/2) @ q)
    def pt(a, u, tilt=.30):   # a bucket seen from a little above
        r = r0 + (r1 - r0)*u; return (r*math.sin(a), bot + (top - bot)*u - tilt*r*math.cos(a)*.62, r*math.cos(a))
    n = 13
    for k in range(n):
        for d in (1, -1):
            for j in range(8): tube(pt(2*math.pi*(k + d*j*.45)/n, j/8), pt(2*math.pi*(k + d*(j+1)*.45)/n, (j+1)/8), .0105)
    solid(bm, "black"); bm = bmesh.new()
    for u, r in ((0, .035), (1, .045)):
        for k in range(64): tube(pt(2*math.pi*k/64, u), pt(2*math.pi*(k+1)/64, u), r)
    solid(bm, "black")
    if full:
        for i, (x, y, z, r) in enumerate(((-.20, .52, .02, .25), (.21, .56, .05, .23), (.02, .74, -.12, .22), (.02, .34, .22, .22), (-.12, .0, 0, .30), (.16, -.12, 0, .29), (0, -.40, 0, .32))): ball(r, "white", (x, y, z), rough=.34, seed=i*3.7, sub=3)


def folder():
    poly([[(-.80, .50), (-.72, .58), (-.30, .58), (-.20, .46), (.72, .46), (.80, .38), (.80, -.56), (-.80, -.56)]], 0, "black", .08, .02)
    poly([rect(-.02, .12, 1.34, .78, .02)], .10, "white", .02, .004, (0, .10), 1.5)
    poly([rect(0, -.13, 1.64, .98, .09)], .14, "white", .12, .03)


def paper():
    poly([[(-.58, .78), (.28, .78), (.58, .48), (.58, -.78), (-.58, -.78)]], 0, "white", .04, .008); poly([[(.28, .78), (.58, .48), (.30, .50)]], .04, "grey", .03, .008)
    for k, w in enumerate((.50, .84, .84, .70, .84, .40)): poly([rect(-.42 + w/2, .42 - k*.17, w, .035)], .04, "dark" if k else "black", .01, .002)


def generic(key, t): return lambda: (tile(t), mark(key, 0, "black" if t == "white" else "white", 1.02, .14))


def mail():
    # an envelope, sealed, with the flap pressed down
    tile("white"); W, H = .58, .40
    poly([rect(0, 0, W * 2, H * 2, .05)], 0, "white", .14, .025)
    def bar(a, b, z, w=.028, t="black"):
        dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy); ux, uy = -dy / n * w, dx / n * w
        poly([[(a[0] + ux, a[1] + uy), (b[0] + ux, b[1] + uy), (b[0] - ux, b[1] - uy), (a[0] - ux, a[1] - uy)]], z, t, .02, .004)
    flap = [(-W + .03, H - .02), (W - .03, H - .02), (0, -.06)]
    poly([flap], .13, "grey", .05, .012)
    bar(flap[0], flap[2], .19); bar(flap[1], flap[2], .19); bar(flap[0], flap[1], .19, .018)
    bar((-W + .05, -H + .05), (-.14, .03), .14, .016); bar((W - .05, -H + .05), (.14, .03), .14, .016)
    poly([disc(0, -.06, .085)], .2, "black", .05, .012)


ICONS = {f.__name__: f for f in (finder, notes, photos, compass, messages, calendar, claude, blender, figma, tools, booth, settings, blog, film, trash, folder, paper, mail)}
ICONS["trash-empty"] = lambda: trash(False)
for k, t in dict(cursor="white", openai="black", framer="white", react="white", nextdotjs="black", typescript="black", tailwindcss="white", supabase="black", vercel="white", openrouter="white", adobe="black", ignaru="black", capy="white").items():
    if k in MARKS: ICONS[k] = generic(k, t)


def passes(s, big, w=OUT, h=OUT):
    vl = bpy.context.view_layer; s.render.resolution_percentage = 100
    s.render.resolution_x, s.render.resolution_y = (w * SS, h * SS) if big else (w // 2, h // 2)
    s.cycles.samples = 1 if big else 48; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = not big
    s.cycles.pixel_filter_type = "BOX" if big else "BLACKMAN_HARRIS"; s.cycles.filter_width = .01 if big else 1.5
    for k in ("use_pass_position", "use_pass_normal", "use_pass_object_index", "use_pass_material_index"): setattr(vl, k, big)
    f = Path(tempfile.mkdtemp()) / "p.exr"; s.render.filepath = str(f); bpy.ops.render.render(write_still=True)
    d = {k: v.pixels for p in OpenEXR.File(str(f), separate_channels=True).parts for k, v in p.channels.items()}
    return lambda end: next(v for k, v in d.items() if k.endswith(end))


def render(name, out, scene=None, w=OUT, h=OUT, css=CSS, span=2):
    """An icon, or any other small scene: `span` is how many units across it is, `css` how many pixels across it is shown."""
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.max_bounces = s.cycles.diffuse_bounces = 1; s.render.film_transparent = True
    s.view_settings.view_transform = "Raw"; s.render.image_settings.media_type = "MULTI_LAYER_IMAGE"; s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"; s.render.image_settings.color_depth = "32"
    sky = bpy.data.worlds.new("w"); sky.use_nodes = True; sky.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); sky.node_tree.nodes["Background"].inputs[1].default_value = .42; s.world = sky
    L = bpy.data.lights.new("l", "AREA"); L.shape = "DISK"; L.size = 1.6; L.energy = 620; lo = bpy.data.objects.new("l", L); s.collection.objects.link(lo); lo.location = (-3.4, 4.6, 4.2); lo.rotation_euler = Vector((-3.4, 4.6, 4.2)).to_track_quat("Z", "Y").to_euler()
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = span; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); co.location = (0, 0, 10); s.camera = co
    (scene or ICONS[name])()
    for i, o in enumerate(x for x in bpy.data.objects if x.type == "MESH"): o.pass_index = i + 1
    g, l = passes(s, True, w, h), passes(s, False, w, h)
    N = np.stack([g(f"Normal.{k}") for k in "XYZ"], -1).astype(np.float32); z = g("Position.Z").astype(np.float32)
    ids, m = g("Object Index.X").round().astype(np.int32), g("Material Index.X").round().astype(np.int32)
    n = (h * SS, w * SS); S = w * SS / css; lum = cv2.resize(l("Combined.G").astype(np.float32), n[::-1], interpolation=cv2.INTER_CUBIC)
    solid_ = ids > 0; lum = np.clip(lum / np.percentile(lum[solid_], 90), 0, 1)
    add_ = np.array([0, *TONES.values()], np.float32)[np.clip(m, 0, len(TONES))]; black = add_ > 1
    T = np.clip((1 - lum) * 1.25 + np.where(black, 0, add_) - .10, 0, 1); T[~solid_] = 0
    C = np.zeros(n, np.float32); wob = (noise(n, 40 * S, 5) * .8 + noise(n, 14 * S, 6) * .3) * S; hand = 1 + noise(n, 18 * S, 7) * .16
    lab = np.where(solid_ & ~black, 1, 0).astype(np.int32); Tb = cv2.GaussianBlur(T, (0, 0), .5 * S)
    Z, when = np.full(n, 9, np.float32), (0., 1.)   # the pen also keeps time, which an icon has no use for
    hatch(C, Z, when, Tb, lab, 1, math.radians(-48), 2.9 * S, .17, .62, .45, 1.25, S, wob, 11, 16 * S, 60 * S)
    hatch(C, Z, when, Tb, lab, 1, math.radians(-8), 3.0 * S, .52, .88, .45, 1.05, S, wob, 12, 10 * S, 34 * S)
    sil, crease = np.zeros(n, bool), np.zeros(n, bool); zz = np.where(solid_, z, -9)
    for ax in (0, 1):
        q, qz = np.roll(ids, 1, ax), np.roll(zz, 1, ax)
        sil |= (q != ids) & ((q == 0) | (ids == 0)); crease |= (q != ids) & (q > 0) & solid_
        crease |= (q == ids) & solid_ & ((np.abs(qz - zz) > .035) | ((np.roll(N, 1, ax) * N).sum(-1) < .80))
    seam = line(crease, 1.05 * hand, S)
    shine = np.where(black & solid_, smooth(.80, .97, lum) * (N[..., 2] < .93), 0)     # a black thing shows only its lit edge
    k = np.where(black, 1 - np.maximum(seam * .9, shine), np.maximum(C, seam)) * solid_
    k = np.maximum(k, line(sil, 1.9 * hand, S))
    yy, xx = np.mgrid[0:n[0], 0:n[1]].astype(np.float32)
    dx, dy = ((noise(n, 26 * S, 11 + i) * .27 + noise(n, 9 * S, 13 + i) * .12) * S for i in (0, 1))
    k = cv2.remap(k.astype(np.float32), xx + dx, yy + dy, cv2.INTER_LINEAR)
    fill = nd.binary_fill_holes(solid_) if name.startswith("trash") else solid_
    a = np.maximum(cv2.remap(cv2.GaussianBlur(fill.astype(np.float32), (0, 0), .25 * S), xx + dx, yy + dy, cv2.INTER_LINEAR), k)
    k, a = (cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA) for q in (k, a)); c_ = np.clip(k / np.maximum(a, 1e-4), 0, 1)
    Image.fromarray(np.dstack([(255 - 237 * c_).round().astype(np.uint8), (a * 255).round().astype(np.uint8)]), "LA").save(f"{out}/{name}.png")


if __name__ == "__main__":
    out, *names = sys.argv[1:]; Path(out).mkdir(parents=True, exist_ok=True)
    for q in names or ICONS: render(q, out)
