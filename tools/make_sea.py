#!/usr/bin/env python3
"""The sea at Brighton: the pictures of assets/art26_manifest.json made ready for the game. Each was painted whole; nothing is joined to anything here."""
import math, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art/"); G = os.path.join(R, "game/assets/img/")
op = lambda n: Image.open(A + n + ".png").convert("RGBA")
def save(im, n, q=200):
    a = im.getchannel("A").point(lambda v: 255 if v > 110 else 0); c = im.convert("RGB").quantize(q, dither=Image.Dither.NONE).convert("RGBA"); c.putalpha(a); c.save(G + n + ".png", optimize=True); print(n, c.size, os.path.getsize(G + n + ".png"))
def trim(im): return im.crop(im.getchannel("A").point(lambda v: 255 if v > 110 else 0).getbbox())
for a, b in (("sv_before_0", "i_sea0"), ("sv_sea", "i_sea"), ("sv_coach", "i_coach"), ("sv_yellow", "i_yellow"), ("sv_open_0", "i_yellow2"), ("sv_fish", "i_fishes"), ("sv_road", "se_road")): save(op(a), b)
save(op("sv_terrace").crop((0, 0, 448, 220)), "se_town1")
t = op("sv_terrace2"); p = t.load()  # the tea-shop's board had scribble upon it for a name
LET = {"T": ("111", "010", "010", "010", "010"), "E": ("111", "100", "110", "100", "111"), "A": ("010", "101", "111", "101", "101"), "S": ("111", "100", "111", "001", "111")}
box = [(x, y) for y in range(154, 164) for x in range(246, 274) if min(p[x, y][:3]) > 150]
x0, x1 = min(b[0] for b in box), max(b[0] for b in box); y0, y1 = min(b[1] for b in box), max(b[1] for b in box); print("board", x0, y0, x1, y1)
for y in range(y0, y1 + 1):
    for x in range(x0, x1 + 1): p[x, y] = (206, 188, 150, 255)
x = (x0 + x1) // 2 - 7; yy = (y0 + y1) // 2 - 2
for ch in "TEAS":
    for j, r in enumerate(LET[ch]):
        for i, c in enumerate(r):
            if c == "1": p[x + i, yy + j] = (58, 40, 30, 255)
    x += 4
save(t, "se_town2")
w = trim(op("sv_wave")); q = w.load(); N = lambda y, k: math.sin(y * .37 + k) * 3 + math.sin(y * .93 + k * 2) * 2.4 + math.sin(y * .13 + k * 3) * 4  # the foot of it ran straight up the edge of the paper: now it breaks unevenly
for y in range(222, w.height):
    n = max(0, round(9 + N(y, 1) - (y - 222) * .05 + max(0, 240 - y) * .5))
    for x in range(n): q[x, y] = (0, 0, 0, 0)
    for x in range(n, min(n + 3 + round(abs(N(y, 2)) * .6), w.width)): q[x, y] = (238, 246, 236, 255) if x < n + 3 else (206, 226, 214, 255)
save(w, "se_wave")
save(op("sv_edge").crop((0, 0, 187, 384)), "se_shore")
save(trim(op("sv_props_0")), "se_lamp"); save(trim(op("sv_props_1")), "se_tea"); save(trim(op("sv_rider2")), "se_rider"); save(trim(op("sv_props_3")), "se_hat")
c = op("sv_before_0").crop((88, 156, 126, 195)); q = c.load()  # the ship alone, to go up with it: everything that is not sky or sea
for y in range(c.height):
    a = q[0, y]
    for x in range(c.width):
        r = q[x, y]
        if r[2] > r[0] + 24 and r[2] > 120: q[x, y] = (0, 0, 0, 0)
save(trim(c), "se_ship")
