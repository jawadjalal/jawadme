"""The three things sticking out of each folder on the desktop: public/os/peek, a row for each folder in src/os/Icons.tsx."""
from pathlib import Path
from PIL import Image, ImageOps
pub = Path(__file__).parent.parent / "public"; W, H = 120, 150
ROWS = [
    ("work/hypjam/brick-camera", "work/hypjam/brick-works", "work/hypjam/brick-tiles"),
    ("work/2026-11/fishaudio-board", "work/2026-11/spreadjam-c1", "work/2026-11/outpace-board"),
    ("work/2026-11/capyhack-blue-one-eighty", "work/2026-11/jam-books", "work/2026-11/capyhack-homescreen-empty-slot"),
    ("work/logos/bevel-stack", "work/logos/hypjam-tiles", "work/logos/ignaru"),
    ("ads/new/spacex", "ads/type/lovable-a", "ads/type/mistral-a"),
    ("sites/mercy", "sites/parade", "sites/tavola"),
    ("work/d/fish-it", "work/d/cosmos-spike-blades", "work/d/blade-ball"),
]
s = Image.new("RGB", (3 * W, len(ROWS) * H))
for r, row in enumerate(ROWS):
    for c, f in enumerate(row): s.paste(ImageOps.fit(Image.open(pub / f"{f}.webp").convert("RGB"), (W, H), Image.LANCZOS), (c * W, r * H))
s.save(pub / "os/peek.webp", quality=80, method=6); s.save(pub / "os/peek.avif", quality=70, speed=3)
