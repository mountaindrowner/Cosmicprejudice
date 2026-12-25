"""The ornate ring round the tureen, which fills as the soup is stirred: laurel between two twisted ropes, and a rosette at each quarter.
Modelled as a relief and lit from the upper left, then brought down to the game's own pixels. so_ring0: tarnished; so_ring1: gilt; so_ring2: angry.
   python3 tools/make_soup_ring.py"""
import numpy as np
from PIL import Image
N, K, R = 144, 6, 62.; M = N * K; c = (np.arange(M) + .5) / K - N / 2; X, Y = np.meshgrid(c, c); r = np.hypot(X, Y); th = np.arctan2(Y, X)
h = np.where(abs(r - R) < 5.6, .25, 0.)
def put(v): global h; h = np.maximum(h, v)
dome = lambda q: np.sqrt(np.clip(1 - q, 0, 1))
for rr in (R - 5, R + 5): put(np.where(abs(r - rr) < 1.5, 1.1 * dome(((r - rr) / 1.5) ** 2) * (.72 + .28 * np.cos(th * 64 + (r - rr) * 1.6)), 0) + (abs(r - rr) < 1.5) * .3)
n = 36
for i in range(n):
    a = (i + .5) / n * 2 * np.pi
    if abs((np.degrees(a) + 45) % 90 - 45) < 6: continue
    for s in (-1, 1):                                    # a pair of leaves, leaning on along the ring
        cx, cy = np.cos(a) * (R + 1.75 * s), np.sin(a) * (R + 1.75 * s); d = a + np.pi / 2 - .5 * s; u = (X - cx) * np.cos(d) + (Y - cy) * np.sin(d); v = -(X - cx) * np.sin(d) + (Y - cy) * np.cos(d)
        w = 2.1 * (1 - np.clip(u / 4.2, -1, 1) ** 2) + 1e-6; put(np.where((abs(u) < 4.2) & (abs(v) < w), .35 + 1.15 * dome((v / w) ** 2) - .35 * np.exp(-(v / .3) ** 2), 0))
for k in range(4):
    a = k * np.pi / 2; x, y = X - np.cos(a) * R, Y - np.sin(a) * R; q = np.hypot(x, y); f = np.arctan2(y, x)
    put(np.where(q < 7.4, .5 + .5 * dome((q / 7.4) ** 2), 0)); pet = 5.9 * (.74 + .26 * np.cos(f * 8)); put(np.where(q < pet, 1. + 1.3 * dome(((q - 3.6) / 3) ** 2) * (.7 + .3 * np.cos(f * 8)), 0)); put(np.where(q < 2, 1.6 + 1.6 * dome((q / 2) ** 2), 0))
gy, gx = np.gradient(h, 1 / K); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); lit = np.clip((gx * .62 + gy * .66 + .62) * nz, 0, 1.2) * .82 + np.clip(h, 0, 3) * .07
lit = np.where(h <= .26, .24, lit); al = (h > 0).astype(float); bx = lambda a: a.reshape(N, K, N, K).mean((1, 3)); A = bx(al); L = bx(lit * al) / np.maximum(A, 1e-6)
rim = (A > .45); L = (L - .08) / .72
for k, ramp in enumerate((['120d0a', '241d18', '3a322b', '51483f', '6b6155', '8a7f6c'], ['241204', '5a3210', '93601c', 'c78d30', 'ecc45c', 'fff0b0'], ['1c0705', '4a120c', '7c2418', 'ab3e2a', 'd4684e', 'f4ac8c'])):
    C = np.array([[int(s[i:i + 2], 16) for i in (0, 2, 4)] for s in ramp]); q = np.clip((L * len(ramp)).astype(int), 0, len(ramp) - 1); out = np.dstack([C[q], rim * 255]).astype('uint8'); Image.fromarray(out, 'RGBA').save(f'game/assets/img/so_ring{k}.png')
