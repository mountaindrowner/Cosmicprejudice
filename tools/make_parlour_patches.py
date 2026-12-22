#!/usr/bin/env python3
"""The Repeating Rooms: cut small altered pieces out of the cardroom painting, one per difference.
Each patch is the same size and place as the piece of the painting it covers (see PATCH in parlour.js)."""
import os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(R, "assets/raw/art")
src = Image.open(os.path.join(A, "cardroom.png")).convert("RGB")

def save(name, im, box): im.crop(box).save(os.path.join(A, f"cr_{name}.png")); print(name, box, (box[2]-box[0], box[3]-box[1]))
def lum(p): return p[0] * .3 + p[1] * .59 + p[2] * .11

def nearest(x, y, ok, reach=14):
    best = None
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            q = (x + dx, y + dy)
            if 0 <= q[0] < src.width and 0 <= q[1] < src.height and ok(*q, src.getpixel(q)):
                d = dx * dx + dy * dy * 3
                if best is None or d < best[0]: best = (d, src.getpixel(q))
    return best[1] if best else src.getpixel((x, y))

# the candle on the table has gone out: no flame, a dull stick (the light it threw is taken away in the game)
im = src.copy(); px = im.load(); box = (108, 78, 131, 111)
wall = lambda x, y, p: 108 <= x <= 130 and y < 99 and lum(p) < 75 and not 114 <= x <= 123
for y in range(80, 90):
    for x in range(113, 124): px[x, y] = nearest(x, y, wall)
for y in range(90, 110):
    for x in range(112, 128):
        r, g, b = src.getpixel((x, y)); green = g > r and g > b
        if (116 <= x <= 121 or y >= 97) and not green and lum((r, g, b)) > 40: px[x, y] = (int(r * .5), int(g * .54), int(b * .62))
save("candle", im, box)
# one picture has been taken down, and the paper is paler where it hung
im = src.copy(); px = im.load(); box = (92, 17, 107, 32)
for y in range(17, 32):
    for x in range(92, 107):
        r, g, b = src.getpixel((84 + (x - 92) % 7, y)); k = 1 if y in (17, 31) or x in (92, 106) else 1.28
        px[x, y] = (min(255, int(r * k)), min(255, int(g * k)), min(255, int(b * k)))
save("picture", im, box)
# the sitter has left the large portrait: only the bare canvas, paler than the figure was, so that it can be seen on a telephone
im = src.copy(); px = im.load(); box = (59, 11, 74, 32)
for y in range(15, 28):
    for x in range(63, 71): k = 1 - (y - 15) * .018; px[x, y] = tuple(int(c * k) for c in ((118, 104, 82) if (x + y) % 5 else (106, 93, 74)))
save("sitter", im, box)
# no cards on the right of the table
im = src.copy(); px = im.load(); box = (123, 116, 148, 131)
cloth = lambda x, y, p: 108 <= x <= 152 and 108 <= y <= 133 and p[1] > p[0] and p[1] > p[2] and 84 < lum(p) < 112
for y in range(117, 131):
    for x in range(123, 148):
        if not cloth(x, y, src.getpixel((x, y))) and y < 124 + (148 - x) * .5: px[x, y] = nearest(x, y, cloth)
save("cards", im, box)
# the silver candlestick has gone from the mantelpiece
im = src.copy(); px = im.load(); box = (188, 29, 197, 50)
for y in range(29, 49):
    for x in range(188, 197): px[x, y] = src.getpixel((x - 5 if x - 5 < 188 else x - 9, y - 12 if y > 40 else y))
save("stick", im, box)
