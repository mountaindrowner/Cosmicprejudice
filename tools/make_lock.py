"""The lock in the bottom of the keepsake drawer: an engraved brass plate with eight little windows. k_lock: the plate (188 x 96).
   python3 tools/make_lock.py"""
import numpy as np
from PIL import Image
W, H, K = 188, 96, 6; X, Y = np.meshgrid((np.arange(W * K) + .5) / K - W / 2, (np.arange(H * K) + .5) / K - H / 2); dome = lambda q: np.sqrt(np.clip(1 - q, 0, 1))
ax, ay = np.abs(X), np.abs(Y)
# the outline: a long plate, its ends drawn out into a shell and its corners let in
d = np.maximum(ax - 78, ay - 34); c = np.hypot(ax - 78, ay - 34); body = (d < 0) & (c > 9); end = np.hypot((ax - 76) / 1.0, Y / 1.25) < 16; top = np.hypot(X / 1.7, ay - 33) < 11
S = body | end | top; h = np.where(S, 2., 0.)
def put(v, m): global h; h = np.where(m & S, np.maximum(h, v), h)
def cut(v, m): global h; h = np.where(m & S, h - v, h)
from PIL import ImageFilter
def dist(m):                                                   # how far in from the edge
    o = np.zeros(m.shape); a = m.copy()
    for i in range(1, 34):
        a = a & np.roll(a, 1, 0) & np.roll(a, -1, 0) & np.roll(a, 1, 1) & np.roll(a, -1, 1); o += a
    return o / K
e = dist(S); h = np.where(S, h + 1.7 * dome(((e - 1.6) / 1.7) ** 2) * (e < 3.3), 0); cut(.7, (e > 3.5) & (e < 4.1))
th = np.arctan2(Y, ax - 76); r = np.hypot((ax - 76), Y / 1.25); m = (ax > 77) & (r < 12); put(2.3 + 1.3 * dome((r / 12) ** 2) * (.45 + .55 * np.cos(th * 9) ** 2), m)      # shells at the ends
r = np.hypot(X / 1.7, ay - 26); th = np.arctan2(ay - 26, X / 1.7); m = (ay > 26.5) & (r < 14.5); put(2.3 + 1.3 * dome((r / 14.5) ** 2) * (.45 + .55 * np.cos(th * 9) ** 2), m)   # and above and below
def curl(x0, y0, R, s, t0, turns=1.5, w=1.5):                  # a scroll of leaf
    for i in range(110):
        u = i / 109; a = t0 + s * u * turns * 2 * np.pi; q = R * (1 - u * .82); x, y = x0 + np.cos(a) * q, y0 + np.sin(a) * q; ww = w * (1 - u * .4); m = (X - x) ** 2 + (Y - y) ** 2 < ww ** 2; put(2.2 + 1.5 * dome(((X - x) ** 2 + (Y - y) ** 2) / ww ** 2), m)
        if i % 12 == 5 and u < .75:
            for g in range(4): lx, ly = x + np.cos(a) * (g + 1) * 1.1, y + np.sin(a) * (g + 1) * 1.1; lw = 1.2 * (1 - g / 5); m = (X - lx) ** 2 + (Y - ly) ** 2 < lw ** 2; put(2.1 + 1.1 * dome(((X - lx) ** 2 + (Y - ly) ** 2) / lw ** 2), m)
for sx in (-1, 1):
    for sy in (-1, 1): curl(sx * 34, sy * 23.5, 6.2, sx * sy, np.pi * (0 if sx < 0 else 1)); curl(sx * 52, sy * 23, 5.6, -sx * sy, np.pi * (0 if sx < 0 else 1)); curl(sx * 66, sy * 21.5, 3.6, sx * sy, np.pi * (0 if sx < 0 else 1), 1.2, 1.2)
for sx in (-1, 1): # screws
    for sy in (-1, 1): q = np.hypot(X - sx * 73.5, Y - sy * 23); put(2.2 + 1.6 * dome((q / 2.9) ** 2), q < 2.9); cut(1.4, (q < 2.6) & (np.abs((X - sx * 73.5) * .8 + (Y - sy * 23) * .6) < .45))
dark = np.zeros(S.shape, bool); fr = (ax < 73) & (ay < 14.5); put(2.6, fr); rim = fr & ((ay > 12.6) | (ax > 71.1)); put(3.6 - .3 * np.cos(X * 2.1) * (ay > 12.6), rim)
for i in range(8):
    x = (i - 3.5) * 17.6; u, v = np.abs(X - x), np.abs(Y); m = (u < 7.6) & (v < 11.2); put(3.4, m); hole = (u < 6.2) & (v < 9.8); dark |= hole
gy, gx = np.gradient(h, 1 / K); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); L = np.clip((gx * .5 + gy * .7 + .62) * nz, 0, 1.4); hl = np.clip((gx * .45 + gy * .6 + .66) * nz, 0, 1) ** 14; L = .1 + .62 * L + .5 * hl + .05 * np.sin(X * .06 - Y * .1)
b = lambda a: a.reshape(H, K, W, K).mean((1, 3)); A = b(S.astype(float)); L = b(L * S) / np.maximum(A, 1e-6); D = b(dark.astype(float)) > .5; by = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47, (H // 4, W // 4))
ramp = np.array([[int(s[i:i + 2], 16) for i in (0, 2, 4)] for s in ['1a0e06', '3c2410', '65421b', '8f6428', 'b88a3a', 'd9b056', 'f0d182', 'fff1bd']]); q = np.clip((L * 8 + by * .5).astype(int), 0, 7); out = ramp[q]; m = A > .5; ed = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); out[ed] = [20, 12, 6]; out[D] = [14, 10, 8]
Image.fromarray(np.dstack([out, m * 255]).astype('uint8'), 'RGBA').save('game/assets/img/k_lock.png')
