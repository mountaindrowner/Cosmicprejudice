"""A plain front to a pair of breeches: no creases and no seam where nobody ought to be made to look. Used by make_carriage.py pack.
   plain(a) takes one figure, seen from the front, as an array of RGBA, and gives it back mended."""
import numpy as np; from scipy import ndimage as nd
WHO = {'w_sirw', 'w_harr', 'w_denny', 'w_g1', 'w_x1', 'w_g2', 'w_x2', 't_g1', 't_g2'}   # those in light breeches; upon the black ones nothing shows
def plain(a, hint=0):
    a = a.copy(); c = a[..., :3].astype(int); lum = c.sum(2) / 3; solid = a[..., 3] > 0
    mid = c[128:150, 48:80].reshape(-1, 3); u, n = np.unique(mid // 6, axis=0, return_counts=True); near = mid[(mid // 6 == u[n.argmax()]).all(1)]; base = np.median(near, 0).astype(int)
    far = np.abs(c - base).sum(2); cloth = solid & (lum > lum_floor(base)) & (np.abs((c - base) - (c - base).mean(2, keepdims=True)).max(2) < 34)
    # the place where the legs part: the highest of the dark that stands between them
    dark = solid & (lum < 45); best = None
    for y in range(125, 160):
        for x in range(52, 77):
            if dark[y, x] and dark[y:y + 7, x - 2:x + 3].any(1).all() and cloth[y, x - 8:x - 3].mean() > .6 and cloth[y, x + 4:x + 9].mean() > .6 and cloth[y - 4:y - 1, x - 2:x + 3].mean() > .7: best = (x, y); break
        if best: break
    if not best: return a, None
    if hint and abs(best[1] - hint) > 6: best = (best[0], hint)
    x0, ya = best; soft = shade(c, cloth, far, base, 40, 110); up = solid & ~cloth; up[ya + 2:] = False; lab, n = nd.label(up, np.ones((3, 3))); big = np.bincount(lab.ravel()) > 60; big[0] = False
    odd = up & ~big[lab]                                           # a crease so dark that it stands alone is a crease all the same
    inside = cloth | odd | (dark & (np.abs(np.arange(a.shape[1]) - x0) <= 3) & (np.arange(256)[:, None] > ya - 12) & (np.arange(256)[:, None] < ya + 7))
    for y in range(ya - 34, ya + 16):
        for x in range(x0 - 25, x0 + 26):
            if not inside[y, x] or not inside[y, min(x, x0):max(x, x0) + 1].all() and y <= ya: continue
            d = abs(x - x0); low = ya + 5 + .4 * min(d, 9); top = ya - 15 if d > 9 else ya - 30      # a wide low band is smoothed, and the seam above it
            if y < top: continue
            if d > 17 and not cloth[y, x + (6 if x > x0 else -6)]: continue     # the round of the leg keeps its shade
            if y <= low: a[y, x, :3] = base
            elif y <= ya + 15 and 3 < d < 18 and spot(far, cloth, x, y): a[y, x, :3] = base     # a crease upon a leg; not the shade of the whole leg
    near = a[ya - 16:ya + 6, x0 - 12:x0 + 13]; near[near[..., :3].astype(int).sum(2) < base.sum() * .72, :3] = base     # any speck that is left
    for x in range(x0 - 1, x0 + 2):                                             # and the line between begins softly
        for y in range(ya + 5, ya + 9):
            if dark[y, x]: a[y, x, :3] = soft
    return a, best
def spot(far, cloth, x, y):
    w = far[y - 3:y + 4, x - 3:x + 4]; return far[y, x] > 24 and (w < 24).mean() > .5
def walk(L):
    """all the steps of one walk, by the same rule"""
    at = [q[1] for q in (plain(a)[1] for a in L) if q]; h = int(np.median(at)); return [plain(a, h)[0] for a in L]
def lum_floor(base): return 48 if base.mean() < 140 else 80
def shade(c, cloth, far, base, lo, hi):
    m = cloth & (far > lo) & (far < hi * 1.6) & (c.sum(2) < base.sum()); m[:110] = 0; m[190:] = 0; p = c[m]
    if not len(p): return (base * .82).astype(int)
    u, n = np.unique(p // 8, axis=0, return_counts=True); return np.median(p[(p // 8 == u[n.argmax()]).all(1)], 0).astype(int)
def scenes(G='game/assets/img/'):
    """the two story pictures of Mr. Bingley full in front: the same creases, taken out by hand. Harmless to do twice."""
    from PIL import Image
    for n, base, soft, boxes, tip in (('wd_two', (219, 216, 200), (168, 160, 146), [(39, 217, 56, 224), (47, 207, 47, 217), (41, 225, 45, 225), (49, 225, 54, 225)], [(47, 225), (47, 226)]), ('nf_day', (139, 123, 99), (98, 89, 76), [(136, 220, 151, 229)], [(144, 230), (145, 230), (145, 231)])):
        im = Image.open(G + n + '.png').convert('RGB'); p = im.load(); base = p[43, 214] if n == 'wd_two' else p[150, 216]
        for x0, y0, x1, y1 in boxes:
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1): p[x, y] = base
        for q in tip: p[q] = soft
        im.save(G + n + '.png', optimize=True)
if __name__ == '__main__': scenes()
