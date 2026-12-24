"""The front door of the assembly with its shutter, five sharper faces, and two fish with their skins on.  python3 tools/make_doorfish.py"""
import numpy as np
from PIL import Image
class nd:  # the few things wanted from an image library
    def binary_dilation(m, k=None):
        r = 1 if k is None else k.shape[0] // 2; q = np.pad(m, r); return np.any([np.roll(q, (i, j), (0, 1)) for i in range(-r, r + 1) for j in range(-r, r + 1)], 0)[r:-r, r:-r]
    def erode(m, k): return ~nd.binary_dilation(~m, k)
    def binary_closing(m, k): return nd.erode(nd.binary_dilation(m, k), k)
    def binary_opening(m, k): return nd.binary_dilation(nd.erode(m, k), k)
    def label(m):
        lab = np.zeros(m.shape, int); n = 0
        for y, x in zip(*np.where(m)):
            if lab[y, x]: continue
            n += 1; todo = [(y, x)]; lab[y, x] = n
            while todo:
                a, b = todo.pop()
                for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= c < m.shape[0] and 0 <= d < m.shape[1] and m[c, d] and not lab[c, d]: lab[c, d] = n; todo.append((c, d))
        return lab, n
    def binary_fill_holes(m): lab, _ = nd.label(~np.pad(m, 1)); return (lab != lab[0, 0])[1:-1, 1:-1]
A, G = 'assets/raw/art/', 'game/assets/img/'
load = lambda p: np.asarray(Image.open(p).convert('RGBA')).copy()
def save(a, n): Image.fromarray(a.astype('uint8'), 'RGBA').save(G + n + '.png', optimize=True); print(n, a.shape[1::-1])
hard = lambda a: np.dstack([a[..., :3], np.where(a[..., 3] > 127, 255, 0)])
# each fish twice over, with its skin and without: the skin is whatever is different between the two
for i, (bare, whole, K) in enumerate((('sp_salm19', 'sp_salmsk19', 3), ('sp_sole', 'sp_solesk', 3)), 1):
    w, s = hard(load(A + bare + '.png')).astype(int), hard(load(A + whole + '.png')).astype(int); ys, xs = np.where(w[..., 3] > 0); box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); w, s = w[box], s[box]
    d = nd.binary_opening(nd.binary_closing(np.abs(w - s).sum(2) > 60, np.ones((3, 3))), np.ones((K, K))); lab, n = nd.label(d); big = nd.binary_fill_holes(lab == 1 + np.argmax([(lab == j + 1).sum() for j in range(n)]))
    if i == 1:  # the lemons round the salmon are not quite the same lemons: keep to the outline of the fish
        yy, xx = np.mgrid[:big.shape[0], :big.shape[1]]; top = np.interp(xx, (17, 40, 58, 75, 90, 110, 130, 156), (44, 37, 31, 30, 31, 34, 40, 43)); bot = np.interp(xx, (17, 30, 50, 65, 88, 104, 130, 156), (57, 62, 68, 71, 71, 69, 62, 57)); big = (yy >= top) & (yy <= bot) & (xx >= 40) & (xx <= 156)
    k = np.where(big[..., None], s, 0); k[..., 3] = np.where(big & (s[..., 3] > 0), 255, 0); save(w, f'so_fish{i}'); save(k, f'so_skin{i}'); print('  skin', np.where(big.any(0))[0][[0, -1]])
# the door: the hole in it made deeper by drawing the planks out, and a little more of them below
d = load(A + 'mc_door.png'); y0, m = 69, 5; strip = d[y0:y0 + m]; d = np.vstack([d[:y0 + m], strip[::-1], strip, strip[::-1], strip, d[y0 + m:]]); d = np.vstack([d, d[-14:][::-1]])
hole = nd.label(d[..., :3].astype(int).sum(2) < 8)[0]; hole = hole == hole[92, 108]; ys, xs = np.where(hole); print('hole', xs.min(), xs.max(), ys.min(), ys.max()); d[..., 3] = np.where(hole, 0, 255); save(d, 'mc_door')
q = hard(load(A + 'mc_shut_3.png')); ys, xs = np.where(q[..., 3] > 0); save(q[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'mc_shut')
for n, v in {'squire': 1, 'officer': 1, 'attorney': 0, 'curate': 2}.items(): save(hard(load(A + f'mcp_{n}_{v}.png')), 'mcp_' + n)
# Mr. Smith, close to
sm = hard(load(A + 'mcp_squire_1.png')).astype(float)
def smear(seed):
    r = np.random.default_rng(seed); o = sm.copy(); H, W = o.shape[:2]; cx, cy, rx, ry = W * .47, H * .36, W * .205, H * .30; tone = np.array([196, 158, 134.]); sh = 0
    for y in range(H):
        if y % 2 == 0: sh = int(np.clip(sh + r.integers(-4, 5), -11, 11))
        for x in range(W):
            e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if e > 1.0 or sm[y, x, 3] < 128: continue
            xs = np.arange(x - 11, x + 12) + sh; xs = xs[np.abs(xs - cx) < rx * .92]; q = sm[max(0, y - 2):y + 3][:, np.clip(xs, 0, W - 1)].reshape(-1, 4); q = q[q[:, 3] > 127][:, :3]; m = q.mean(0) if len(q) else tone
            k = min(1, (1 - e) * 3.4); c = (m * .74 + tone * (1.06 - .22 * e) * .26) * (.95 if (y // 2 + seed) % 3 == 0 else 1); o[y, x, :3] = sm[y, x, :3] * (1 - k) + c * k
    return np.clip(o, 0, 255)
save(np.hstack([smear(i) for i in range(6)]), 'mcp_smith')
