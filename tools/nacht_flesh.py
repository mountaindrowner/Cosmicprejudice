#!/usr/bin/env python3
"""Things made of people for Nacht, out of the portraits we have, in their own pixels and colours:
 n_ports   the row with no faces: not a flat of paint, but skin that has grown over what was there
 n_throat  Mr. Collins's neck: a length of it, with the folds, the cords, and rather too many Adam's apples
 n_card    a visiting card"""
import math, os, random
import numpy as np
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(R, "game/assets/nacht")
lum = lambda a: a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11

def healed(stare, blank):
    """what was in the face, seen through skin: the staring face, blurred, and put into four tones of the blank one"""
    s, b = np.asarray(stare).astype(float), np.asarray(blank).astype(float); out = b.copy()
    d = np.abs(s[..., :3] - b[..., :3]).sum(-1) > 24; ys, xs = np.nonzero(d & (b[..., 3] > 200))
    mid = b[int(np.median(ys)), int(np.median(xs)), :3]                                    # the skin of it
    skin = (b[..., 3] > 200) & (np.abs(b[..., :3] - mid).sum(-1) < 120) & (b[..., 0] > b[..., 2] + 25)
    seen = np.zeros(skin.shape, bool); st = [(int(np.median(ys)), int(np.median(xs)))]       # only the face: not the neck, nor the hands
    while st:
        y, x = st.pop()
        if 0 <= y < 128 and 0 <= x < 128 and skin[y, x] and not seen[y, x]: seen[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    seen &= np.arange(128)[:, None] <= ys.max() + 9
    L = lum(s); L = np.where(seen, L, np.nan); fill = np.where(np.isnan(L), lum(mid[None, None])[0, 0], L)
    g = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(2.3))).astype(float); g2 = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9))).astype(float)
    m = lum(mid[None, None])[0, 0]; yy, xx = np.nonzero(seen); cx, rx = (xx.min() + xx.max()) / 2, (xx.max() - xx.min()) / 2
    v = 1 + np.clip((g - g2) / 92, -.25, .07) - .1 * np.clip((np.arange(128)[None, :] - cx) / rx, 0, 1) ** 2                       # the hollows, where things were; and it turns from the light
    e = seen & ~(np.roll(seen, 1, 1) & np.roll(seen, -2, 1) & np.roll(seen, -1, 0)); v = np.where(e, np.minimum(v, .82), v)
    lit = np.array([(236, 198, 160), (220, 174, 136), (196, 146, 112), (168, 116, 90), (140, 92, 74)], float); T = np.clip(lit * (mid / lit[0]), 0, 255)
    at = np.clip((1.035 - v) / .085, 0, 4); chk = (np.add.outer(np.arange(128), np.arange(128)) % 2) - .5; near = np.abs(at % 1 - .5) < .1; n = np.clip(np.rint(at + chk * .3 * near), 0, 4).astype(int)      # five flat tones, as the rest of the face is made, with a stitch of dots where they meet
    n = np.asarray(Image.fromarray(n.astype("uint8")).filter(ImageFilter.MedianFilter(3))); out[..., :3] = np.where(seen[..., None], T[n], b[..., :3])
    return Image.fromarray(out.astype("uint8"))

def ports():
    p = os.path.join(O, "n_ports.png"); s = Image.open(p).convert("RGBA")
    for i in range(8):
        a, b = s.crop((i * 128, 0, i * 128 + 128, 128)), s.crop((i * 128, 128, i * 128 + 128, 256)); src = a
        if i == 7: src = Image.open(os.path.join(R, "game/assets/port/LONG.png")).convert("RGBA").crop((0, 0, 128, 128))   # in the upper row that one is somebody else
        s.paste(healed(src, b), (i * 128, 128))
    s.save(p, optimize=True)

def throat(w=33, h=192):
    random.seed(1813); T = [(22, 14, 20), (142, 88, 74), (184, 126, 102), (214, 164, 134), (233, 194, 160), (243, 212, 180)]; a = np.zeros((h, w, 4), "uint8"); lv = np.zeros((h, w))
    for y in range(h):
        for x in range(w):
            u = (x - 1) / (w - 3) * 2 - 1; lv[y, x] = 4.35 - 3.1 * max(0, u + .1) ** 1.7 - 1.7 * max(0, -u - .55) * 1.6
            c = -.12 + .5 * math.sin(y * .033 + .4); lv[y, x] -= .8 * math.exp(-((u - c) / .09) ** 2); lv[y, x] += .5 * math.exp(-((u - c + .16) / .1) ** 2)     # a cord, going slowly round it
    y = 6
    while y < h:                                                                               # the folds: they hang, and are not ruled
        dip, sk, x0, x1 = random.uniform(2.2, 4.2), random.uniform(-1.6, 1.6), random.choice((-1, -.96, -.7, -.4)), random.choice((1, .96, .8, .45))
        for x in range(1, w - 1):
            u = (x - 1) / (w - 3) * 2 - 1
            if x0 <= u <= x1:
                v = int(round(y + dip * (1 - u * u) + sk * u))
                for q, d in ((v, -1.45), (v + 1, -.45), (v - 1, .4), (v - 2, .25)):
                    if 0 <= q < h: lv[q, x] += d
        y += random.choice((5, 6, 7, 7, 8, 9, 12))
    for cy in (34, 71, 104, 151):                                                              # and these
        for yy in range(-9, 10):
            for xx in range(-7, 8):
                r = math.hypot(xx / 6.2, yy / 8.2); X, Y = 11 + xx + int(3 * math.sin(cy)), cy + yy
                if r < 1 and 0 < X < w - 1 and 0 <= Y < h: lv[Y, X] += .9 * (1 - r) if xx - yy * .4 < 1 else -.95 * (1 - (r - .55) ** 2)
    for y in range(h):
        for x in range(w):
            l = lv[y, x] + (.22 if (x + y) % 2 else -.22) * (1 if abs(lv[y, x] % 1 - .5) < .08 else 0); a[y, x] = (*T[max(1, min(5, int(round(l))))], 255)
        a[y, 0] = a[y, w - 1] = (*T[0], 255)
    Image.fromarray(a).save(os.path.join(O, "n_throat.png"), optimize=True)

def card(w=112, h=68):
    a = np.zeros((h + 3, w + 3, 4), "uint8"); a[3:, 3:] = (0, 0, 0, 90); a[:h, :w] = (238, 230, 210, 255); a[0, :w] = a[:h, 0] = (252, 247, 232, 255); a[h - 1, :w] = a[:h, w - 1] = (170, 156, 130, 255)
    a[h - 2, 1:w - 1] = a[1:h - 1, w - 2] = (214, 203, 178, 255); r = np.random.RandomState(4)
    for _ in range(150): y, x = r.randint(3, h - 3), r.randint(3, w - 3); a[y, x, :3] = (230, 221, 199)
    for (y0, x0, y1, x1) in ((5, 5, 5, w - 6), (h - 6, 5, h - 6, w - 6), (5, 5, h - 6, 5), (5, w - 6, h - 6, w - 6)): a[y0:y1 + 1, x0:x1 + 1, :3] = (196, 183, 152)     # the plate-mark
    for y, x in ((0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)): a[y, x] = 0
    Image.fromarray(a).save(os.path.join(O, "n_card.png"), optimize=True)

def make(): ports(); throat(); card()
if __name__ == "__main__": make()
