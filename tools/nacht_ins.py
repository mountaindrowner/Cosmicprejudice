#!/usr/bin/env python3
"""The five frights of Chapters XIV to XXIII made ready (bought: assets/art33_manifest.json, tools/gen_nin.py).
Each is a whole page, 216 by 384. What moves in it is laid on as a sheet: so many frames side by side."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art/"); N = os.path.join(R, "assets/raw/nin/"); O = os.path.join(R, "game/assets/nacht/")
W, H = 216, 384
op = lambda p: np.array(Image.open(p).convert("RGB")).astype(np.int16)
def save(a, n, colours=0):
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); im = im.quantize(colours, method=Image.Quantize.FASTOCTREE if im.mode == "RGBA" else Image.Quantize.MEDIANCUT, dither=0) if colours else im; im.save(O + n + ".png", optimize=True); print(n, im.size, os.path.getsize(O + n + ".png") // 1024, "KB")
def black(a, t=16): a = a.copy(); a[a.max(2) < t] = 0; return a

# Mrs. Bennet: the mouth was painted open, and bought closing. It is played the other way. The top and the foot of the page do not move
p = black(op(A + "n_in_mrsb_0.png")); f = [black(op(N + f"mrsb_{i}.png")) for i in range(15, -1, -1)]; pick = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]
for q in f:   # above the row where the two agree best it is the page itself: else there is a line across her cap
    st = p[96:352]; n = 1 + int(np.argmin([np.abs(st[k] - q[k + 1]).sum(1).clip(0, 120).mean() + np.abs(st[k + 1] - q[k]).sum(1).clip(0, 120).mean() for k in range(22)])); q[:n] = st[:n]
save(p, "n_in_mrsb"); save(np.concatenate([f[i] for i in pick], 1), "n_in_mrsb_m", 128)

# Mr. Collins, and Elizabeth
save(black(op(A + "n_in_collins_0.png")), "n_in_collins")
e = black(op(A + "n_in_eliz_0.png")); save(e, "n_in_eliz")
g = [black(op(N + f"eliz2_{i}.png"), 26) for i in (2, 3, 4)] + [black(op(N + "elast40_0.png"))]; save(np.concatenate(g, 1), "n_in_eliz_m", 128)

# Jane: the lid and what it is the lid of, each by itself
j = black(op(A + "n_in_jane2_0.png")); cut = 219; al = lambda a: np.dstack([a, np.where(nd.binary_dilation(a.max(2) > 0, iterations=1), 255, 0)])
lum = j.sum(2) // 3
for y in range(188, cut + 1):   # single dark specks along the lip
    for x in range(50, 165):
        if lum[y, x] < 90 and min(lum[y, x - 1], lum[y, x + 1]) > 120: j[y, x] = (j[y, x - 1] + j[y, x + 1]) // 2
def solid(a):   # her two hindmost teeth were rings
    t = a.sum(2) // 3 > 70; hole = nd.binary_fill_holes(t) & ~t; hole[:cut] = False; hole[242:] = False; a[hole] = (128, 108, 100); return a
def whole(a):   # a curl which has been cut through is not left hanging in the air
    lab, n = nd.label(a.max(2) > 0, np.ones((3, 3))); size = nd.sum(a.max(2) > 0, lab, range(1, n + 1)); a[lab != 1 + int(np.argmax(size))] = 0; return a
lid, jaw = j.copy(), j.copy(); lid[cut:] = 0; jaw[:cut] = 0; lid, jaw = whole(lid), solid(whole(jaw)); save(al(lid)[:cut + 2], "n_in_lid", 128); save(al(jaw)[cut - 2:], "n_in_jaw", 128)

# Miss de Bourgh, upon the ceiling. When she turned over she left bits of her first gown behind her in the plaster: those are taken out
c = op(A + "n_in_ceiling_0.png"); F = [op(N + f"ceiling_{i}.png") for i in range(21)]; save(c, "n_in_ceiling"); yy, xx = np.mgrid[:256, :W]; late = np.median(np.stack(F[13:17]), 0).astype(np.int16)
for i in range(1, 17):
    d = np.abs(F[i] - late).sum(2) > 40; lab, n = nd.label(nd.binary_closing(d, iterations=1), np.ones((3, 3))); size = nd.sum(d, lab, range(1, n + 1)); her = nd.binary_dilation(lab == 1 + int(np.argmax(size)), iterations=2)
    left = ~her & (yy < 200) & ((xx < 78) | (xx > 132)); F[i][left] = late[left]
save(np.concatenate(F[1:], 1), "n_in_ceiling_m", 160)
