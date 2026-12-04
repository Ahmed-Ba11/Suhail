"""Soft Focus hero photos (round 3b): selective + progressive blur, baked into the file so
glisse glass refracts exactly the scene the eye sees. Output: hero-photos/soft/<city>-<level>.jpg
(git-ignored, the user's own photos). Run from this folder: python -I _soft.py

Bands (the hero shows the full image height, so image y% == hero y%):
  0-28%   status bar + location  -> stronger blur, gentle top shade
  34-76%  landmark + greeting    -> soft focus only: texture gone, shape kept
  82-100% ask bar + filter       -> medium blur so the glass reads calm, light haze, no dark shade
"""
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageStat
import os

SRC = {"riyadh": "riyadh-madain-saleh.jpg", "jeddah": "jeddah-coast.jpg", "makkah": "makkah-mountains.jpg"}
# (landmark band radius, top radius, bottom radius) in px at 900w; 900px -> 390 css px (~0.43)
LEVELS = {"s": (1.6, 9, 7), "m": (2.6, 12, 9), "l": (4.0, 16, 12)}
W = 900


def ramp(h, stops):
    """Vertical L mask from [(t, value 0..1), ...] with linear interpolation."""
    m = Image.new("L", (1, h))
    for y in range(h):
        t = y / (h - 1)
        for (t0, v0), (t1, v1) in zip(stops, stops[1:]):
            if t0 <= t <= t1:
                k = (t - t0) / (t1 - t0) if t1 > t0 else 0
                k = k * k * (3 - 2 * k)  # smoothstep: no visible seams
                m.putpixel((0, y), int(255 * (v0 + (v1 - v0) * k)))
                break
    return m


os.makedirs("hero-photos/soft", exist_ok=True)
for city, f in SRC.items():
    im = Image.open("hero-photos/" + f).convert("RGB")
    im = im.resize((W, round(W * im.height / im.width)), Image.LANCZOS)
    w, h = im.size
    for k, (rs, rt, rb) in LEVELS.items():
        soft = im.filter(ImageFilter.GaussianBlur(rs))
        # Orton-style glow: a wide blur screened in at low strength = soft-focus bloom, keeps shape
        glow = im.filter(ImageFilter.GaussianBlur(rs * 7))
        soft = Image.blend(soft, ImageChops.screen(soft, glow), 0.28)
        top = im.filter(ImageFilter.GaussianBlur(rt))
        bot = im.filter(ImageFilter.GaussianBlur(rb))
        # progressive blur: top band -> soft band -> bottom band
        out = Image.composite(top, soft, ramp(h, [(0, 1), (.2, 1), (.36, 0), (1, 0)]).resize((w, h)))
        out = Image.composite(bot, out, ramp(h, [(0, 0), (.74, 0), (.88, 1), (1, 1)]).resize((w, h)))
        out = ImageEnhance.Color(out).enhance(1.12)
        # top shade only (status bar + location); no bottom darkening
        shade = Image.new("RGB", (w, h), (10, 12, 28))
        out = Image.composite(shade, out, ramp(h, [(0, .28), (.26, 0), (1, 0)]).resize((w, h)))
        # light atmospheric haze from the horizon's own colour over the lower ground
        hz = tuple(int(v) for v in ImageStat.Stat(out.crop((0, int(h * .5), w, int(h * .66)))).mean)
        out = Image.composite(Image.new("RGB", (w, h), hz), out, ramp(h, [(0, 0), (.6, 0), (1, .24)]).resize((w, h)))
        out.save(f"hero-photos/soft/{city}-{k}.jpg", quality=88, optimize=True)
print("ok")
