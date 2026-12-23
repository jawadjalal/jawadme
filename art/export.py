"""Turns the drawings into the files the site serves. python export.py <wallpaper png dir> <icon png dir>"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
wall, ic = map(Path, sys.argv[1:3]); out = Path(__file__).parent.parent / "public/os"
(out / "wall").mkdir(parents=True, exist_ok=True); (out / "icons").mkdir(parents=True, exist_ok=True)
for f in sorted(wall.glob("*.png")):
    a = Image.open(f).convert("RGBA")
    if f.stem.startswith(("wide", "tall")):
        for w in ((2880, 1728) if f.stem.startswith("wide") else (1170,)):
            b = a if a.width == w else a.resize((w, round(a.height * w / a.width)), Image.LANCZOS); b.save(out / "wall" / f"{f.stem}-{w}.webp", quality=62, method=6, alpha_quality=80)
    else: a.save(out / "wall" / f"{f.stem}.webp", quality=70, method=6)
for f in sorted(ic.glob("*.png")):
    # a rim of paper round every icon: nothing on white, and the edge of a black tile at night
    a = Image.open(f).convert("RGBA").resize((256, 256), Image.LANCZOS)
    rim = a.getchannel("A").filter(ImageFilter.GaussianBlur(3.4)).point(lambda v: max(0, min(255, (v - 14) * 9)))
    b = Image.new("RGBA", a.size, (255, 255, 255, 0)); b.paste((255, 255, 255, 255), (0, 0), rim)
    Image.alpha_composite(b, a).save(out / "icons" / f"{f.stem}.webp", quality=82, method=6)
# the copies most browsers get, at about half the weight; the .webp stays for the ones that can't read them
for f in [*(out / "wall").glob("*.webp"), *(out / "frames").glob("*.webp")]:
    Image.open(f).convert("RGBA").save(f.with_suffix(".avif"), quality=60, speed=3)
