"""The picture at the top of each post, by the same pen as everything else.

    python covers.py <outdir> [slug ...]

The two that are modelled use the icons' script. The other two are made from drawings the site already has.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).parent; PUB = HERE.parent.parent / "public"
sys.path.insert(0, str(HERE.parent / "icons"))
import icons as I  # noqa: E402
from icons import disc, poly, rect  # noqa: E402

W, H, CSS, SPAN = 1600, 900, 620, 3.56


def week():
    """Seven days crossed off, then the one it was made in."""
    for k in range(7):
        x, y = -1.36 + (k % 4) * .46 + (.23 if k > 3 else 0), .29 - (k // 4) * .60; r = (2.5, -1.5, 1, -3, 2, -1, 3)[k]
        poly([rect(0, 0, .39, .49, .035)], 0, "white", .04, .008, (x, y), r); poly([rect(0, .195, .39, .10, .03)], .042, "black", .02, .004, (x, y), r)
        for a in (47, -44): poly([rect(0, 0, .32, .042, .018)], .045, "black", .012, .003, (x, y - .045), a + r * 2)
    poly([rect(0, 0, .94, 1.16, .07)], .02, "black", .10, .025, (1.00, .0), -6)
    c, s = math.cos(math.radians(-6)), math.sin(math.radians(-6)); tick = [(-.29, .0), (-.18, .11), (-.06, -.03), (.23, .32), (.34, .23), (-.06, -.25)]
    poly([[(c*x - s*y + 1.0, s*x + c*y) for x, y in tick]], .12, "white", .07, .02)


def stone():
    """Here lies a design tool."""
    top = [(.50 * math.cos(a), .02 + .50 * math.sin(a)) for a in np.linspace(0, math.pi, 60)]
    poly([[(.50, -.72), *top, (-.50, -.72)]], 0, "white", .36, .05)
    r, y = .118, (.20, -.036, -.272); half = lambda s, cy: [(0, cy + r)] + [(s * (r + r * math.sin(a)), cy + r * math.cos(a)) for a in np.linspace(0, math.pi, 30)] + [(0, cy - r)]
    for cy in y[:2]: poly([half(-1, cy)], .36, "black", .03, .006)
    poly([half(1, y[0])], .36, "black", .03, .006); poly([disc(r + .008, y[1], r)], .36, "black", .03, .006)
    poly([[(0, y[2] + r), (-r, y[2] + r)] + [(-r + r*math.cos(a), y[2] + r*math.sin(a)) for a in np.linspace(math.pi/2, 2*math.pi, 40)]], .36, "black", .03, .006)
    poly([rect(0, -.70, 1.30, .16, .04)], -.02, "grey", .52, .03)
    rng = np.random.default_rng(3)
    for x in np.linspace(-1.62, 1.62, 90):       # grass, higher at the foot of it
        h = (.09 + .14 * rng.random()) * (1.5 if abs(x) < .8 else .8); l = (rng.random() - .5) * .16; y = -.80 + .03 * math.sin(x * 5)
        poly([[(-.014, 0), (.014, 0), (l, h)]], .60 + rng.random() * .1, "black" if rng.random() < .3 else "white", .02, .003, (x + rng.random() * .03, y))


def drawn(name, w): a = Image.open(PUB / "ink" / f"{name}.webp").convert("RGBA"); b = a.crop(a.getbbox()); return b.resize((w, round(b.height * w / b.width)), Image.LANCZOS)


def london(out):
    """The view from the hill, as far as the pen has got."""
    a = Image.open(PUB / "os/wall/wide-day-2160.webp").convert("RGBA"); paper = Image.new("RGBA", a.size, "white"); paper.alpha_composite(a); a = paper.convert("RGB")
    t = np.asarray(Image.open(PUB / "os/wall/wide-day-when.avif").convert("L").resize(a.size, Image.LANCZOS), np.float32)
    x = np.linspace(0, 1, a.width)[None]; k = np.clip((178 - 92 * x - t) / 7 + .5, 0, 1)[..., None]
    b = Image.fromarray((255 - (255 - np.asarray(a, np.float32)) * k).round().astype(np.uint8)); w = 1800; h = round(w * H / W); b = b.crop((200, b.height - h - 120, 200 + w, b.height - 120)).resize((W, H), Image.LANCZOS).convert("RGBA")
    p = drawn("pen", 430); b.alpha_composite(p, (int(W * .60), int(H * .62) - p.height)); b.convert("RGB").save(out)


def quiet(out):
    """A launch, and everyone who came."""
    b = Image.new("RGBA", (W, H), (255, 255, 255, 0)); r, p = drawn("m-rocket", 470), drawn("m-pigeon", 190)
    b.alpha_composite(r, (980, H - r.height - 60)); b.alpha_composite(p, (330, H - p.height - 66)); b.save(out)


if __name__ == "__main__":
    out, *names = sys.argv[1:]; Path(out).mkdir(parents=True, exist_ok=True)
    COVERS = {"how-i-got-into-okara": week, "i-dont-use-figma": stone, "i-redrew-macos-in-ink": london, "why-i-started-ignura": quiet}
    for n in names or COVERS:
        f = COVERS[n]
        if f in (week, stone): I.render(n, out, f, W, H, CSS, SPAN)
        else: f(f"{out}/{n}.png")
        if f is stone:
            a = Image.open(f"{out}/{n}.png").convert("RGBA"); p = drawn("m-pigeon", 200); a.alpha_composite(p, (W // 2 - 105, 219 - p.height + 6)); a.save(f"{out}/{n}.png")
