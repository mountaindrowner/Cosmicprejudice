"""The callers in A Lamp for Miss de Bourgh: gentlemen we have, and no face on any of them.  python3 tools/make_faceless.py
   assets/raw/cast/ -> game/assets/img/lm_men_<height>.png: a row a gentleman, in the order of WHO, and the columns of tools/make_cast.py"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import Delaunay
sys.path.insert(0, 'tools'); import make_cast as C
WHO = ['gent1b', 'gent2b', 'gent3b', 'harrington', 'gent1', 'gent3', 'partner']
def edge(A):
    on = np.pad(A[..., 3] > 127, 1); return on[1:-1, 1:-1] & ~(on[2:, 1:-1] & on[:-2, 1:-1] & on[1:-1, 2:] & on[1:-1, :-2])
def smooth(im, seed, back):
    """the smooth skin that 'nobody' has, laid only where the face is: the hair, the collar and the outline are left as they were drawn. back: he is turned away, and has nothing to hide"""
    if back: return im
    A = np.asarray(im).astype(float); y0, y1 = im.getbbox()[1], im.getbbox()[3]; h = y1 - y0; mx, mn = A[..., :3].max(2), A[..., :3].min(2); s = (mx - mn) / (mx + 1e-9); row = (np.arange(A.shape[0])[:, None] - y0) / h
    skin = (A[..., 3] > 127) & (mx > 150) & (s > .12) & (s < .6) & (A[..., 0] >= A[..., 1]) & (A[..., 1] >= A[..., 2] - 4) & (row > .06) & (row < .205)
    n, k = ndi.label(skin, np.ones((3, 3))); size = ndi.sum(skin, n, range(1, k + 1)); some = np.isin(n, 1 + np.nonzero(size > size.max() * .16)[0])
    q = np.argwhere(some); hull = Delaunay(q); g = np.indices(some.shape).reshape(2, -1).T   # whatever lies among the skin is face: brows, eyes, nose and mouth
    face = (hull.find_simplex(g) >= 0).reshape(some.shape) & (A[..., 3] > 127) & ~edge(A)
    ys, xs = np.nonzero(face); cx, cy, rx, ry = xs.mean(), ys.mean(), np.ptp(xs) / 2 + 1, np.ptp(ys) / 2 + 1; tone = np.median(A[face & skin][:, :3], 0) * .5 + np.array([188, 180, 168]) * .5; rnd = np.random.default_rng(seed); o = A.copy()
    for y in range(ys.min(), ys.max() + 1):
        f = rnd.uniform(.94, 1.03)
        for x in np.nonzero(face[y])[0]: o[y, x, :3] = np.clip(tone * f * (1.08 - .2 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)), 0, 255)
    return Image.fromarray(o.astype('uint8'), 'RGBA')
for r, i in enumerate(WHO): C.all_[i] = [smooth(f, n * 7 + r, n in (3, 4, 5) or n > 19) for n, f in enumerate(C.frames(i))]
if __name__ == '__main__':
    for s in C.SIZES[1:]:
        cw, ch = int(s * .84) // 2 * 2 + 4, int(s * 1.16) + 4; sh = Image.new('RGBA', (cw * 26, ch * len(WHO)))
        for r, i in enumerate(WHO):
            fs = C.all_[i]; b0 = fs[0].getbbox(); k = s * C.share(i) / (b0[3] - b0[1])
            for n, f in enumerate(fs):
                b = f.getbbox(); grp = fs[:8] if n < 8 else fs[8 + (n - 8) // 6 * 6:14 + (n - 8) // 6 * 6]; ax = (b[0] + b[2]) / 2 if n < 8 else f.width / 2
                sh.paste(C.small(f, k, ax, C.box(grp)[3] - 1, cw, ch), (n * cw, r * ch))
        p = f'game/assets/img/lm_men_{s}.png'; sh.quantize(200, method=2, dither=0).save(p, optimize=True); print(s, sh.size, os.path.getsize(p))
