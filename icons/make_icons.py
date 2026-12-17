"""Draws the app icon (one tile of the wall) at each size phones ask for."""
from math import cos, pi, sin
from pathlib import Path
from PIL import Image, ImageDraw

COBALT, SUN, WHITE = "#1f3fa6", "#f7b718", "#ffffff"
BIG = 2048

def square(cx, cy, r, angle):
    return [(cx + r * cos(angle + i * pi / 2), cy + r * sin(angle + i * pi / 2)) for i in range(4)]

im = Image.new("RGB", (BIG, BIG), COBALT)
d = ImageDraw.Draw(im)
def disc(x, y, r, c):
    d.ellipse([x - r, y - r, x + r, y + r], fill=c)
for x in (0, BIG):
    for y in (0, BIG):
        disc(x, y, BIG * .30, WHITE); disc(x, y, BIG * .21, COBALT); disc(x, y, BIG * .12, SUN)
mid = BIG / 2
for a in (0, pi / 4):
    d.polygon(square(mid, mid, BIG * .31, a), fill=WHITE)
for a in (0, pi / 4):
    d.polygon(square(mid, mid, BIG * .20, a), fill=SUN)
disc(mid, mid, BIG * .075, COBALT)
for n in (180, 192, 512):
    im.resize((n, n), Image.LANCZOS).save(Path(__file__).parent / f"icon-{n}.png", optimize=True)
