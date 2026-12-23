"""The camera, the pointer, the title and the sound, over the frames film.cjs took.

    python post.py <frames dir> <out.mp4> [n ...]     with numbers: just those stills, to look at

The sounds are made here from noise and sine waves: a pen, paper, a click. No samples and no music.
"""
import json, os, subprocess, sys, glob, wave
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.signal import butter, sosfilt

HERE = Path(__file__).parent; W, H, SR, FPS = 1920, 1080, 48000, 60
SRC = Path(sys.argv[1]); D = json.load(open(SRC / "0/track.json")); T, EV = D["track"], D["events"]
F = {int(os.path.basename(f)[:5]): f for f in glob.glob(str(SRC / "*/*.jpg"))}
cur = Image.open(HERE / "cur.png").convert("RGBA"); title = Image.open(HERE / "title.png").convert("RGBA"); N = len(T)
END = next(e["n"] for e in EV if e["name"] == "title")
yy, xx = np.mgrid[0:H, 0:W]; HT = ((xx + yy) % 30) / 30.0


def one(n):
    im = Image.open(F[n]).convert("RGB"); sx = im.width / 1440
    mx, my, down, cx, cy, z = T[n]; w, h = 1440 / z, 810 / z
    x = min(max(cx - w / 2, 0), 1440 - w); y = min(max(cy - h / 2, 0), 810 - h)
    im = im.resize((W, H), Image.LANCZOS if z < 1.4 else Image.BICUBIC, box=(x * sx, y * sx, (x + w) * sx, (y + h) * sx))
    if 128 < n < END + 20:
        k = (1.05 + .35 * (z - 1)) * (.86 if down else 1); c = cur.resize((int(cur.width * k / 2), int(cur.height * k / 2)), Image.LANCZOS)
        px, py = (mx - x) * W / w, (my - y) * H / h; im.paste(c, (int(px - 3 * k * 1.5), int(py - 2 * k * 1.5)), c)
    if n >= END:
        t = min(1, (n - END) / 48); a = np.asarray(title.getchannel("A")).astype(np.uint8) * (HT < t * 1.02)
        im.paste((255, 255, 255), (0, 0), Image.fromarray(a.astype(np.uint8)))
    return im.tobytes()


# --- the sound
rng = np.random.default_rng(5)


def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def noise(s): return rng.standard_normal(int(s * SR))
def env(n, a, r):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR)); e[:na] *= np.linspace(0, 1, na); e[n - nr:] *= np.linspace(1, 0, nr) ** 2; return e


def scratch(s, level=.16):
    """A nib on paper: short strokes, each its own length and weight."""
    out = np.zeros(int(s * SR)); t = 0.0
    while t < s - .05:
        d = .04 + rng.random() * .16; g = band(noise(d), 1800 + rng.random() * 1200, 7000); g *= env(len(g), .012, d * .5) * (.4 + rng.random() * .6)
        i = int(t * SR); out[i:i + len(g)] += g[:len(out) - i]; t += d * (.55 + rng.random() * .6)
    return out * level * env(len(out), .05, .5)


def click():
    t = np.arange(int(.05 * SR)) / SR; tick = band(noise(.05), 2500, 9000) * np.exp(-t * 500) * .5
    return tick + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 110) * .35


def paper(s=.24, up=True, level=.2):
    n = noise(s); k = int(len(n) / 8); parts = []
    for i in range(8):
        f = 500 + 3000 * ((i if up else 7 - i) / 7); parts.append(band(n[i * k:(i + 1) * k], f * .6, f * 1.6))
    out = np.concatenate(parts); return out * env(len(out), s * .35, s * .55) * level


def bell(f, s=1.4, level=.12):
    t = np.arange(int(s * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2) * env(len(t), .004, .2) * level


def mix(path):
    out = np.zeros(int(N / FPS * SR) + SR)
    def put(n, g, at=0.0):
        i = int((n / FPS + at) * SR); g = g[:max(0, len(out) - i)]; out[i:i + len(g)] += g
    for e in EV:
        n, k = e["n"], e["name"]
        if k == "pen": put(n, scratch(e["len"] / FPS, .22))
        elif k == "click": put(n, click())
        elif k == "open": put(n, paper(.26, True), .03)
        elif k == "close": put(n, paper(.16, False, .14), .03)
        elif k == "paper": put(n, paper(.3, True, .16))
        elif k == "scroll": put(n, paper(e["len"] / FPS, False, .035))
        elif k == "grab": put(n, click() * .7)
        elif k == "dusk": put(n, bell(392), .2); put(n, bell(261.6, 1.8), .7)
        elif k == "title": put(n, scratch(.9, .2), .05); put(n, bell(523.3, 1.8, .1), .55)
    out = out[:int(N / FPS * SR)]; out *= 0.7 / max(1e-9, np.abs(out).max())
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    out = sys.argv[2]
    if len(sys.argv) > 3:
        for n in map(int, sys.argv[3:]): Image.frombytes("RGB", (W, H), one(n)).save(f"{out}.{n}.png")
        sys.exit()
    wav = str(Path(out).with_suffix(".wav")); mix(wav)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                          "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                          "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:a", "aac", "-b:a", "128k", "-shortest", out], stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(one, range(N), chunksize=4): p.stdin.write(b)
    p.stdin.close(); sys.exit(p.wait())
