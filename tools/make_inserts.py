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
Image.open(R + "i_compass2.png").convert("RGB").save(R + "i_compass_red.png") # one hand, one arm (assets/art14_manifest.json); his coat was red already
def within(name, seed, stop=24): # everything reached from here without crossing a black line
    l = np.asarray(Image.open(R + name + ".png").convert("RGB")).astype(float) @ [.3, .59, .11]; m = np.zeros(l.shape, bool); todo = [seed]
    while todo:
        x, y = todo.pop()
        if 0 <= x < l.shape[1] and 0 <= y < l.shape[0] and not m[y, x] and l[y, x] > stop: m[y, x] = True; todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return m
coat = within("i_watch", (10, 330)); print(redden("i_watch", (0, 0, 216, 384), lambda q, l: coat, 1.35, 26))
im = Image.open(R + "i_watch_red.png"); d = ImageDraw.Draw(im); c = (111, 167)
for hours, n, w in ((3.75, 14, 2), (9, 21, 1)): t = math.radians(hours * 30 - 90); d.line([c, (round(c[0] + math.cos(t) * n), round(c[1] + math.sin(t) * n))], fill=(34, 26, 34), width=w)
d.rectangle([c[0] - 1, c[1] - 1, c[0] + 1, c[1] + 1], fill=(150, 104, 40)); im.save(R + "i_watch_red.png")

# a smear in the sky over Longbourn: each row of it takes the colour of the sky beside it. Kept as <name>_red.png, which build_assets.py prefers
a = np.asarray(Image.open(R + "longbourn_ext.png").convert("RGB")).astype(int).copy(); l = a @ [.3, .59, .11]
for y in range(80):
    row = a[y]; pink = (row[:, 0] - row[:, 1] > -2) & (l[y] > 196); sky = (row[:, 1] - row[:, 0] > 5) & (l[y] > 205)
    for x in np.where(pink)[0]:
        c = np.where(sky)[0]; c = c[np.argsort(abs(c - x))[:9]]
        if len(c): a[y, x] = np.median(row[c], 0)
Image.fromarray(a.astype("uint8")).save(R + "longbourn_ext_red.png")

# the tea bell, at the size of the tea things it stands among (assets/art15_manifest.json)
im = Image.open(R + "s_teabell.png").convert("RGBA"); im = im.crop(im.getbbox()); w, h = round(im.width * .56), round(im.height * .56)
a = np.asarray(im.resize((w, h), Image.BOX)).copy(); a[..., 3] = np.where(a[..., 3] > 110, 255, 0); a[a[..., 3] == 0] = 0; Image.fromarray(a).save(R + "s_teabell_red.png")
# the last picture of Chapter X, and the one hen who looks round: her face, over her own back
im = Image.open(R + "x_hens.png").convert("RGB"); p = im.load()
FACE = {222: "..RrR...", 223: ".kRRRk..", 224: "kcccccck", 225: "kcccccck", 226: "kEcYcEck", 227: "kccYYcck", 228: "kcrYrcck", 229: "kcrRrcck", 230: ".kcrcck."}
for y, row in FACE.items():
    for i, c in enumerate(row):
        if c != ".": p[104 + i, y] = {"k": (9, 8, 12), "c": (146, 121, 92), "E": (12, 9, 10), "Y": (222, 178, 84), "R": (158, 44, 34), "r": (112, 30, 26)}[c]
im.save(R + "x_hens_b.png")
