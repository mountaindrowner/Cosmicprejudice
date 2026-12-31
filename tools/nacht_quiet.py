"""The small pictures for js/nacht/quiet.js, and the head that leans round the door in XV. All of them out of pictures we own; nothing is bought.
   python3 tools/nacht_quiet.py   then   python3 tools/build_nacht.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A = 'game/assets/img/'; N = 'game/assets/nacht/'
rgb = lambda p: np.array(Image.open(p).convert('RGB')).astype(int)
def save(a, n): Image.fromarray(a.astype(np.uint8), 'RGBA').save(N + n + '.png', optimize=True); print(n, a.shape[1], a.shape[0])
def cut(im, w, h, pal):                       # smaller, and still in the picture's own few colours, with a clean edge
    a = np.array(im.convert('RGBA')).astype(float); a[..., :3] *= a[..., 3:] / 255
    s = np.stack([np.array(Image.fromarray(a[..., i].astype(np.float32)).resize((w, h), Image.BOX)) for i in range(4)], 2); al = s[..., 3:]; s[..., :3] = np.where(al > 0, s[..., :3] / np.maximum(al, 1) * 255, 0)
    d = ((s[..., None, :3] - pal) ** 2).sum(3).argmin(2); return np.dstack([pal[d], np.where(al[..., 0] > 120, 255, 0)])

# 1. he leans round the door: the head upon its side, and no larger than belongs to the hands
p = Image.open(N + 'n_peep.png').convert('RGBA'); a = np.array(p); pal = np.unique(a[a[..., 3] > 200][:, :3], axis=0).astype(float)
if len(pal) > 40: pal = np.array(p.convert('RGB').quantize(40, dither=0).convert('RGB').getcolors(), dtype=object); pal = np.array([c for _, c in pal], float)
big = p.resize((512, 512), 0).rotate(80, Image.NEAREST, expand=True); k = .66 / 4; lean = cut(big, round(big.width * k), round(big.height * k), pal)
ys, xs = np.where(lean[..., 3] > 0); lean = lean[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = lean.shape[:2]; o = np.zeros((h + 26, w, 4)); o[:h] = lean
rng = np.random.default_rng(5)                 # his hair is wet, and hangs down as hair does
for x in range(5, int(w * .6)):
    if rng.random() < .52: continue
    c = np.where(o[:h, x, 3] > 0)[0]
    if not len(c): continue
    n = int(5 + 17 * np.sin(np.pi * (x - 5) / (w * .6)) * (.45 + .55 * rng.random())); y = c.max(); col = [(4, 6, 14), (4, 6, 14), (28, 30, 30), (52, 52, 44)][rng.integers(4)]
    for j in range(n): o[min(y + 1 + j, h + 25), x] = (*col, 255)
save(o, 'n_lean')

# 2. the hedge along the lane, by itself; and a hat to go behind it
a = rgb(A + 'hs_grove.png'); L = a.sum(2) / 3; m = np.zeros(L.shape, bool); m[136:186] = L[136:186] < 74; m[:, :26] = False
top = [138 + (x - 40) * .06 if x < 100 else 146 for x in range(216)]
for x in range(216): m[:int(top[x]), x] = False
deep = nd.uniform_filter(m.astype(float), 5) > .55; m |= deep & (np.arange(384)[:, None] > 150)
save(np.dstack([a, m * 255])[132:188], 'n_hedge')
g = Image.open(A + 'run_gent.png').convert('RGBA'); a = np.array(g); print('gent', a.shape); head = g.crop((0, 0, g.width, 24)); pal = np.unique(a[a[..., 3] > 200][:, :3], axis=0).astype(float); save(cut(head, round(g.width * .56), 13, pal), 'n_hat')

# 3. the four niches upon the stairs at Pemberley, with nobody in them
a = rgb(A + 'pem_hall.png'); o = np.zeros((52, 160, 4))
for i, (x0, y0, bx0, bx1, top, bot, l, r) in enumerate([(28, 108, 15, 30, 19, 48, 13, 32), (148, 108, 10, 26, 19, 48, 8, 27), (28, 220, 12, 28, 13, 38, 12, 28), (148, 220, 12, 28, 13, 38, 12, 28)]):
    c = a[y0:y0 + 52, x0:x0 + 40]; f = c.copy()
    for y in range(top, bot):
        for x in range(bx0, bx1):
            X = 40 - x if i == 1 else x
            if i < 2 and y >= (19 + X * 1.02 if X < 17 else 36.5 + (X - 17) * 2.25) - 1: continue      # the rail goes before it
            f[y, x] = c[top - 1, x] if c[top - 1, x].sum() < c[top - 1, l + 2].sum() + 60 else c[top - 1, l + 2]      # what is over his head is carried down behind him
    d = (abs(f - c).sum(2) > 0); o[:, i * 40:i * 40 + 40] = np.dstack([f, d * 255])
save(o, 'n_niche')

# 4. the seat of Mrs. Bennet's sofa, going down under somebody: five steps of it
a = rgb(A + 'mrsb_room.png').astype(float); X0, Y0, w, h = 56, 206, 80, 56; c = a[Y0:Y0 + h, X0:X0 + w]; yy, xx = np.mgrid[0:h, 0:w]; r_, g_, b_ = c[..., 0], c[..., 1], c[..., 2]
seat = (r_ - b_ > 34) & (r_ > 110); seat = nd.binary_closing(seat, iterations=2); lab, n = nd.label(seat); seat = lab == lab[235 - Y0, 96 - X0]; front = lambda x: 263 - Y0 - (x + X0 - 77) * .5      # the lower edge of the front of it
seat &= yy < front(xx); inner = nd.gaussian_filter(nd.binary_erosion(seat, iterations=1).astype(float), 1.2); o = np.zeros((h, w * 5, 4)); cx, cy = 109 - X0, 229 - Y0
for i in range(5):
    D = 10 * (i + 1) / 5 * np.exp(-((xx - cx) / 12) ** 2 - np.where(yy - cy + (xx - cx) * .42 < 0, ((yy - cy + (xx - cx) * .42) / 9) ** 2, ((yy - cy + (xx - cx) * .42) / 14) ** 2)) * np.clip(inner * 1.3, 0, 1); sy = np.clip(np.round(yy - D), 0, h - 1).astype(int); f = c[sy, xx]
    gy, gx = np.gradient(D); sh = np.clip(1 - gy * .3 - gx * .26, .74, 1.24); f = np.clip(f * (np.round(sh * 12) / 12)[..., None] ** np.array([.82, 1.05, 1.05]), 0, 255); o[:, i * w:i * w + w] = np.dstack([f, (seat & (D > .3)) * 255])
save(o, 'n_seat')

# 5. the two candles upon the card-table, with the flame taken off them
a = rgb(A + 'harringtons.png'); o = np.zeros((14, 22, 4))
for i, x in enumerate((81, 133)):
    c = a[171:185, x:x + 11]; f = c.copy(); q = np.linspace(0, 1, 11)[None, :, None]; f[:6] = c[:6, :1] * (1 - q) + c[:6, 10:] * q if i == 0 else c[:6, 8:9]; o[:, i * 11:i * 11 + 11] = np.dstack([f, ((abs(f - c).sum(2) > 40) & (abs(np.arange(11) - 5) < 3)) * 255])
save(o, 'n_wick')

# 6. a face behind the leaves of the tree on the lawn: where the leaves are thick it is not seen
a = rgb(A + 'lawn_night.png'); L = a.sum(2) / 3; B = nd.gaussian_filter(L, 2.2); best = []
for cy in range(34, 118):
    for cx in range(130, 188):
        e = [L[cy - 3:cy + 4, cx + d - 3:cx + d + 4] for d in (-7, 7)]; r = L[cy - 14:cy + 24, max(0, cx - 14):cx + 15]; best.append((max(v.mean() for v in e) + .6 * r.mean() + r.std() * .3, cx, cy))
best.sort(); P = [best[0]]; P.append(next(b for b in best if abs(b[2] - P[0][2]) > 34 or abs(b[1] - P[0][1]) > 30)); print('eyes', P)
f = np.array(cut(p, 66, 66, np.unique(np.array(p)[np.array(p)[..., 3] > 200][:, :3], axis=0).astype(float)[::3])); o = np.zeros((66, 132, 4))
for i, (_, cx, cy) in enumerate(P):
    for y in range(66):
        for x in range(66):
            X, Y = cx - 33 + x, cy - 31 + y
            if not (0 <= X < 216 and 0 <= Y < 384) or not f[y, x, 3]: continue
            v = f[y, x, :3].mean(); lf = L[Y, X]; o[y, i * 66 + x] = (v * .84, v * .88, v * .96 + 6, 255 * np.clip((62 - lf) / 12, 0, 1) * np.clip((B[Y, X] + 3 - lf) / 5, 0, 1) if v > 30 else 0)
save(o, 'n_leaf')
