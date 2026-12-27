#!/usr/bin/env python3
"""The layers of the film in Chapter XV (game/js/film.js), from the paintings of assets/art30_manifest.json.
All of them keep one size of pixel. The hat is brought to the scale of the head; the shoulders go on down into the lake; the arm is made long enough to be raised."""
import os, glob
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + "/assets/raw/art/"; G = R + "/game/assets/img/"
op = lambda n: np.array(Image.open(A + n + ".png").convert("RGBA"))
def save(a, n, k=200):
    im = Image.fromarray(a.astype(np.uint8)); al = a[..., 3] > 127
    if al.all(): im.convert("RGB").quantize(k, dither=Image.Dither.NONE).save(G + n + ".png", optimize=True)
    else:
        a = a.copy(); a[..., 3] = np.where(al, 255, 0); a[~al] = 0; Image.fromarray(a.astype(np.uint8)).quantize(k, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(G + n + ".png", optimize=True)
    print(n, im.size, os.path.getsize(G + n + ".png"))

# the head: 64 pixels of canvas more at each side, for the slope of the shoulders
h = op("co_head"); h[540:] = 0; S = 64; W = 384; b = np.zeros((560, W + 2 * S, 4), np.uint8); b[:560, S:S + W] = h[:560]
xs = np.where((h[430:530, :, 3] > 0).any(0))[0]; L, Rr = xs.min() + 1, xs.max() - 1; print("shoulders", L, Rr)
b[:, :S + L] = 0; b[:, S + Rr + 1:] = 0
for side, x0, s in ((-1, L, 1), (1, Rr, -1)):
    for d in range(1, 118):
        x = S + x0 + side * d; 
        if not 0 <= x < W + 2 * S: break
        sx = x0 + s * d; sh = int(d * .62 + d * d * .004); col = h[:560, min(max(sx, 0), W - 1)].copy(); out = np.zeros_like(col); out[sh:] = col[:560 - sh]
        top = 400 + sh; out[:top] = 0  # trees of the mirrored side are not wanted twice in the air
        out[..., :3] = (out[..., :3] * max(.55, 1 - d * .006)).astype(np.uint8); b[:, x] = out
b[532:] = 0; save(b, "co_head")

# the hat: its two ends rounded, and to the scale of the head
a = op("co_hat"); E = 22
for x in range(E):
    k = np.sqrt(1 - ((E - x) / E) ** 2); lo, hi = 186 - 42 * k, 190 + 26 * k
    for X in (x, 383 - x):
        m = np.arange(384); a[(m < lo), X] = 0; a[(m > hi) & (m < hi + 14) & (a[:, X, 3] > 0), X, :3] = (20, 18, 22)
im = Image.fromarray(a); w = 300; al = np.array(im.getchannel("A").resize((w, w), Image.LANCZOS)); rgb = np.array(im.convert("RGB").resize((w, w), Image.LANCZOS)) if False else np.array(im.resize((w, w), Image.LANCZOS))
rgb[..., 3] = np.where(al > 110, 255, 0); save(rgb[60:272], "co_hat")

# the hand: the forearm goes on
a = op("co_hand")[:374]; rng = np.random.default_rng(4); N = np.kron(rng.random((40, 60)), np.ones((3, 4)))
for _ in range(2):  # the forearm again below itself, the two let into one another in patches
    T, ov = a[238:374] if _ == 0 else a[238:374], 40; out = np.zeros((a.shape[0] + len(T) - ov, a.shape[1], 4), np.uint8); out[:len(a)] = a; y = len(a) - ov
    for j in range(len(T)):
        use = N[(j * 1) % 120, :a.shape[1]] < j / ov if j < ov else np.ones(a.shape[1], bool); out[y + j][use] = T[j][use]
    a = out
save(a, "co_hand")

p = op("co_party"); w = (p[..., :3].min(-1) >= 246); p[w] = 0; p[:300] = 0
y0 = 316; save(p[y0:], "co_party"); q = p.copy(); c = np.array(Image.open(A + "co_curtsey_1.png").convert("RGBA")); q[340:548, 216:312] = c; save(q[y0:], "co_party2")
for n in ("co_eye", "co_house", "co_lift", "co_eliz", "co_sky"): save(op(n), n, 240)
F = [np.array(Image.open(A + f"co_birds_{i}.png").convert("RGBA")) for i in (5, 0, 9, 12, 13, 9)]
save(np.concatenate(F, 1), "co_birds", 40)
