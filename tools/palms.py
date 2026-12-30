#!/usr/bin/env python3
"""The prints of hands upon glass (n_print_l, n_print_r) were made of loose dots, with a bit of cuff left at the wrist and the fingers cut at the edge.
   Made again from their own outline: whole, damp, thick where a hand presses (the tips, the ball of the thumb, the heel) and thin in the hollow of the palm."""
import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
for n in ("n_print_r",): # and the left is the right, turned over
    p = f"game/assets/nacht/{n}.png"; im = Image.open(sys.argv[1] + f"/{n}.png").convert("RGBA"); a = np.pad(np.array(im)[..., 3] > 60, 3)
    f = nd.convolve(a.astype(int), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]])) >= 2; f = nd.binary_fill_holes(f)
    lab, k = nd.label(nd.binary_opening(f, np.ones((2, 2)))); big = lab == 1 + np.argmax(nd.sum(f, lab, range(1, k + 1))); f = nd.binary_dilation(big, iterations=1) & (f | nd.binary_dilation(big))
    f[45:, :13] = False
    h, w = f.shape; yy, xx = np.mgrid[:h, :w]; wrist = yy > h - 7; f &= ~(wrist & (np.abs(xx - w * (.42 if n.endswith("l") else .6)) > (h - 1 - yy) * 1.1 + 5))
    d = nd.distance_transform_edt(f); rng = np.random.default_rng(5); noise = nd.gaussian_filter(rng.random((h, w)), .8); noise = (noise - noise.min()) / np.ptp(noise)
    palm = np.clip(d / 6.5, 0, 1); al = np.where(f, .62 + .38 * np.clip(d / 1.6, 0, 1), 0); al *= 1 - .55 * palm ** 1.4 * (d > 3); al *= .72 + .5 * noise
    tips = nd.maximum_filter(yy * 0 + (f & ~nd.shift(f, (4, 0), order=0)), 3) > 0; al = np.where(f & tips, np.minimum(1, al * 1.35), al)
    q = np.round(np.clip(al, 0, 1) * 5) / 5; o = np.zeros((h, w, 4), np.uint8); o[..., :3] = (150, 160, 176); o[..., 3] = (q * 235).astype(np.uint8); o = o[3:-3, 3:-3]
    if o.shape[:2] != (im.height, im.width): raise SystemExit("size")
    Image.fromarray(o).save(p); Image.fromarray(o[:, ::-1]).save(p.replace('_r.', '_l.'))
