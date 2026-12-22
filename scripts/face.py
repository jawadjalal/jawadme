"""Cuts his ink portrait (public/design/jawad-ink.webp) into the layers the live face on the home page moves:
  public/me/face.webp   the drawing at twice the size, irises lifted out (the shader puts them back, looking at you)
  public/me/iris.webp   one iris, drawn whole
  public/me/mask.png    r: hair (what a pull can move), g: the head's solid shape, b: the two eye openings
  public/me/bald.webp   the same face before the hair, for the year of curls (RGBA)
Run: python3 scripts/face.py   (needs pillow and numpy)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 2  # layers are drawn at twice the source's 900px
N = 900 * S
src = Image.open("public/design/jawad-ink.webp").convert("RGBA")
paper = Image.new("RGB", src.size, "white")
paper.paste(src, (0, 0), src)
big = np.asarray(paper.convert("L").resize((N, N), Image.LANCZOS), float) / 255
big = np.clip((big - 0.18) / 0.62, 0, 1)  # the upscale softens the pen; this puts the edge back

e = lambda pts: [((x / 4 + 290) * S, (y / 4 + 440) * S) for x, y in pts]  # eye points were read off a 4x crop
EYES = [
    dict(c=(371, 262), r=139,
         up=[(118, 232), (160, 215), (240, 188), (340, 172), (450, 178), (530, 215), (590, 285), (622, 380)],
         lo=[(600, 404), (500, 409), (400, 403), (310, 383), (250, 362), (190, 318), (148, 262)]),
    dict(c=(1208, 398), r=135,
         up=[(1056, 420), (1085, 375), (1130, 338), (1200, 310), (1270, 303), (1350, 325), (1420, 372), (1462, 440)],
         lo=[(1445, 500), (1380, 541), (1300, 545), (1230, 532), (1150, 505), (1085, 476), (1056, 440)]),
]


def smooth(pts, n=400):
    """A Catmull-Rom curve through the points."""
    p = np.array([pts[0], *pts, pts[-1]], float)
    out = []
    for i in range(len(pts) - 1):
        a, b, c, d = p[i : i + 4]
        for t in np.linspace(0, 1, n // (len(pts) - 1), endpoint=False):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)))
    return [*out, tuple(p[-1])]


def mask(draw_fn):
    im = Image.new("L", (N, N), 0)
    draw_fn(ImageDraw.Draw(im))
    return np.asarray(im, float) / 255


face = big.copy()
opening = np.zeros((N, N))
for eye in EYES:
    up, lo = smooth(e(eye["up"])), smooth(e(eye["lo"]))
    o = mask(lambda d: d.polygon(up + lo, fill=255))
    opening = np.maximum(opening, o)
    (cx, cy), = e([eye["c"]])
    r = (eye["r"] / 4 + 3) * S
    yy, xx = np.mgrid[0:N, 0:N]
    disc = ((xx - cx) ** 2 + (yy - cy) ** 2) < r * r
    face[(o > 0.5) & disc] = 1
    # the lower lid's line, where the iris used to be
    im = Image.fromarray((face * 255).astype("uint8"))
    ImageDraw.Draw(im).line([p for p in lo if abs(p[0] - cx) < r], fill=40, width=3)
    face = np.asarray(im, float) / 255
Image.fromarray((face * 255).astype("uint8")).save("public/me/face.webp", quality=82, method=6)

# one iris, whole: rim, hatched ring that opens towards the bottom, pupil, one light
I = 256
rng = np.random.default_rng(3)
im = Image.new("L", (I * 4, I * 4), 255)
d = ImageDraw.Draw(im)
c, R = I * 2, I * 2 * 0.94
d.ellipse([c - R, c - R, c + R, c + R], fill=18)
d.ellipse([c - R * 0.9, c - R * 0.9, c + R * 0.9, c + R * 0.9], fill=255)
for k in range(150):
    a = 2 * np.pi * k / 150 + rng.normal(0, 0.008)
    down = (1 + np.sin(a - 0.25)) / 2  # 1 at the foot
    w = 21 - 13 * down ** 1.4 + rng.normal(0, 1)
    d.line([c + np.cos(a) * R * 0.4, c + np.sin(a) * R * 0.4, c + np.cos(a) * R * 0.93, c + np.sin(a) * R * 0.93], fill=18, width=int(max(5, w)))
d.pieslice([c - R * .93, c - R * .93, c + R * .93, c + R * .93], 200, 340, fill=18)
d.ellipse([c - R * 0.52, c - R * 0.52, c + R * 0.52, c + R * 0.52], fill=18)
hx, hy, hr = c - R * 0.2, c - R * 0.36, R * 0.27
d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=255)
im.resize((I, I), Image.LANCZOS).save("public/me/iris.webp", quality=90, method=6)

# masks
ink = Image.fromarray(((big < 0.6) * 255).astype("uint8")).resize((N // 4, N // 4), Image.BOX).point(lambda v: 255 if v > 30 else 0)
ink = ink.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
ImageDraw.floodfill(ink, (0, 0), 128)  # what the paper outside can reach is not him
solid = np.asarray(ink.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).resize((N, N), Image.BICUBIC), float) / 255
EDGE = [(0, 470), (120, 452), (165, 432), (262, 372), (300, 384), (380, 390), (462, 392), (492, 300), (512, 262), (545, 330), (575, 412), (640, 430), (690, 452), (705, 512), (760, 512), (900, 470)]
above = mask(lambda d: d.polygon([(x * S, y * S) for x, y in EDGE] + [(N, 0), (0, 0)], fill=255))
hair = np.asarray(Image.fromarray((above * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(26 * S)), float) / 255
sm = lambda a: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).resize((900, 900), Image.LANCZOS))
Image.fromarray(np.dstack([sm(hair), sm(solid), sm(opening)])).save("public/me/mask.png")

# before the hair: everything above the edge goes, and a head goes on
bald = big.copy()
fade = mask(lambda d: d.polygon([(x * S, y * S) for x, y in [(0, 0), (900, 0), (900, 560), (712, 520), (703, 512), (688, 470), (640, 438), (560, 432), (470, 398), (300, 398), (275, 520), (236, 520), (212, 470), (166, 436), (110, 470), (0, 500)]], fill=255))
brow = mask(lambda d: d.polygon([(x * S, y * S) for x, y in [(300, 445), (320, 400), (480, 402), (498, 470), (560, 480), (562, 434), (640, 434), (686, 474), (698, 510), (560, 480), (480, 470)]], fill=255))
bald[(fade > 0.5) & (brow < 0.5)] = 1
im = Image.fromarray((bald * 255).astype("uint8"))
d = ImageDraw.Draw(im)
dome = smooth([(x * S, y * S) for x, y in [(170, 437), (160, 360), (178, 262), (238, 168), (335, 108), (450, 88), (560, 104), (648, 166), (698, 262), (712, 370), (710, 450), (704, 516)]], n=900)
for i, p in enumerate(dome):
    w = 3.2 + 1.3 * np.sin(i / 70) + rng.normal(0, 0.15)
    d.ellipse([p[0] - w, p[1] - w, p[0] + w, p[1] + w], fill=18)
for k in range(46):  # shade down the side away from the lamp, following the skull
    i = 30 + k * 7
    x, y = dome[i]
    L = (26 + 26 * np.sin(np.pi * k / 46)) * S * rng.uniform(0.75, 1.1)
    d.line([x + 4, y, x + L * 0.8, y + L * 0.55], fill=30, width=3)
for a, b in [((588, 160), (640, 226)), ((654, 246), (662, 268))]:  # the shine
    d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=24, width=7)
g = np.asarray(im, float) / 255
rgba = np.zeros((N, N, 4), "uint8")
rgba[..., :3] = 18
rgba[..., 3] = ((1 - g) * 255).astype("uint8")
Image.fromarray(rgba).resize((1200, 1200), Image.LANCZOS).save("public/me/bald.webp", quality=84, method=6)

# the still under the live face: what loads first, and what stays where there is no WebGL
Image.fromarray((big * 255).astype("uint8")).resize((900, 900), Image.LANCZOS).save("public/me/still.webp", quality=55, method=6)
