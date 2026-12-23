#!/usr/bin/env python3
"""The close-ups shown on particular lines of the story (assets/raw/art/i_*.png): Mr. Wickham's red coat, and the hands of his watch."""
import math, os
import numpy as np
from PIL import Image, ImageDraw
R = "assets/raw/art/"
def redden(name, box, test, gain=1.35, base=26, polys=None):
    im = Image.open(R + name + ".png").convert("RGB"); a = np.asarray(im).astype(float).copy(); x0, y0, x1, y1 = box; q = a[y0:y1, x0:x1]; l = q @ [.3, .59, .11]; m = test(q, l)
    if polys: # only inside these outlines
        k = Image.new('1', im.size); [ImageDraw.Draw(k).polygon(p, fill=1) for p in polys]; m &= np.asarray(k)[y0:y1, x0:x1]
    v = np.clip(l * gain + base, 0, 255); red = np.stack([np.clip(v * 1.75, 0, 200), v * .42, v * .38], -1); dark = (l < 16)[..., None]; red = np.where(dark, q, red); q[m] = red[m]; Image.fromarray(a.astype("uint8")).save(R + name + "_red.png"); return int(m.sum())
print(redden("i_shop", (40, 160, 160, 330), lambda q, l: (q[..., 2] > q[..., 0] + 8) & (l < 90)))
print(redden("i_compass", (0, 150, 216, 384), lambda q, l: (l < 80) & (l > 9), 1.5, 24, [[(0, 185), (32, 171), (41, 190), (62, 214), (75, 236), (76, 258), (72, 263), (32, 296), (0, 336)], [(130, 262), (147, 238), (176, 214), (207, 199), (216, 196), (216, 384), (186, 346), (166, 312), (138, 286)]]))
print(redden("i_watch", (0, 210, 80, 384), lambda q, l: (l < 150) & (l > 9), 1.35, 26, [[(0, 273), (22, 283), (46, 302), (62, 328), (58, 342), (44, 384), (0, 384)]]))
im = Image.open(R + "i_watch_red.png"); d = ImageDraw.Draw(im); c = (111, 167)
for hours, n, w in ((3.75, 14, 2), (9, 21, 1)): t = math.radians(hours * 30 - 90); d.line([c, (round(c[0] + math.cos(t) * n), round(c[1] + math.sin(t) * n))], fill=(34, 26, 34), width=w)
d.rectangle([c[0] - 1, c[1] - 1, c[0] + 1, c[1] + 1], fill=(150, 104, 40)); im.save(R + "i_watch_red.png")
