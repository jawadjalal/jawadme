"""Lays a screenshot into the laptop in desk.jpg, in the light of the room. Used by og.cjs: place.py shot.png to ...
where "to" is a .jpg file, or a folder that gets Next's opengraph-image.jpg and twitter-image.jpg.

desk.jpg was made with GPT image generation, with a blank white screen. SCREEN is where that screen is, measured from its
edges to a tenth of a pixel, so if the photo changes these four corners do too."""
import os, sys
import numpy as np
from PIL import Image

W, H, S = 1200, 630, 3
BOX = (42, 0, 1732, 887)
SCREEN = [(480.7, 51.4), (1292.1, 51.2), (1292.2, 529.0), (480.7, 529.3)]
HERE = os.path.dirname(os.path.abspath(__file__))


def place(shot):
    site, k = Image.open(shot).convert("RGB"), W / (BOX[2] - BOX[0])
    w, h = site.size
    # a hair past each corner, so no white line shows against the black edge
    out = [(-0.6, -0.6), (0.6, -0.6), (0.6, 0.6), (-0.6, 0.6)]
    at = [(((x - BOX[0]) * k + dx) * S, ((y - BOX[1]) * k + dy) * S) for (x, y), (dx, dy) in zip(SCREEN, out)]
    rows, ends = [], []
    for (x, y), (u, v) in zip(at, [(0, 0), (w, 0), (w, h), (0, h)]):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        ends += [u, v]
    turn = tuple(np.linalg.solve(np.array(rows, float), np.array(ends, float)))
    flat = lambda im, how: im.transform((W * S, H * S), Image.PERSPECTIVE, turn, how).resize((W, H), Image.BOX)
    lit = np.asarray(flat(site, Image.BICUBIC), np.float32) / 255
    mask = np.asarray(flat(Image.new("L", site.size, 255), Image.BILINEAR), np.float32)[..., None] / 255
    # a screen's white is not quite paper and its black is not quite black, and it dims a little away from the window
    x0, x1 = at[0][0] / S, at[1][0] / S
    fall = 1 - 0.035 * np.clip((np.arange(W, dtype=np.float32) - x0) / (x1 - x0), 0, 1)
    lit = (lit * np.array([0.985, 0.98, 0.968], np.float32) + 0.012) * fall[None, :, None]
    desk = np.asarray(Image.open(f"{HERE}/desk.jpg").convert("RGB").crop(tuple(map(round, BOX))).resize((W, H), Image.LANCZOS), np.float32) / 255
    return Image.fromarray((np.clip(desk * (1 - mask) + lit * mask, 0, 1) * 255 + 0.5).astype(np.uint8))


for shot, to in zip(sys.argv[1::2], sys.argv[2::2]):
    im = place(shot)
    for path in [to] if to.endswith(".jpg") else [f"{to}/opengraph-image.jpg", f"{to}/twitter-image.jpg"]:
        im.save(path, quality=90, subsampling=0, optimize=True)
