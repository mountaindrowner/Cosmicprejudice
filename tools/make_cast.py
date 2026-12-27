"""The company, at the sizes the rooms need.  python3 tools/make_cast.py
   assets/raw/cast/<id>/ -> game/assets/img/cast_<height>.png (one row a guest, one column a drawing) and game/js/cast_data.js
   Columns: 0-7 turned (S SE E NE N NW W SW), 8-13 walking S, 14-19 walking E, 20-25 walking N. Walking W is E the other way about."""
import json, glob, os, math, random
import numpy as np
from PIL import Image
R = 'assets/raw/cast/'; M = json.load(open('assets/cast_manifest.json'))['cast']; IDS = [i for i in M if os.path.exists(R + i + '/walking_north_0.png') or os.path.exists(R + i + '/r_south.png')]
DIR = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
SIZES = [36, 44, 52, 62, 80]             # how tall a gentleman of ordinary height stands, in each sheet
TALL = {'darcy': 1.06, 'darcyw': 1.06, 'sirw': .96, 'mrslong': .98, 'nobody': 1.04, 'lydia': .9, 'collins': 1.05, 'ladyc': 1.02, 'anne': .95, 'georg': .97}
# second suits of clothes, so that a full room is not full of the same six people: whose, and how far round the colours go
DYE = {'gent1b': ('gent1', 95, None), 'gent2b': ('gent2', 0, (28, .42)), 'gent3b': ('gent3', 150, None), 'partnerb': ('partner', -130, None),
       'lady1b': ('lady1', 120, None), 'lady1c': ('lady1', -48, None), 'lady1d': ('lady1', 62, None), 'lady3b': ('lady3', 215, None), 'lady3c': ('lady3', -80, None)}
# people we know by their portraits, and who must be known again across a room: whose figure, what is cloth and what is hair, and the colour of each as it is painted (hue, how strong, how light)
DRESS = {'sirw': ('sirw', lambda h, s, v: (h > 185) & (h < 262) & (s > .22), (322, .62, .95), None, None),                                            # plum, as at St. James's
         'bingley': ('bingley', lambda h, s, v: (h > 185) & (h < 262) & (s > .2), (22, .52, 1.12), lambda h, s, v: (h >= 24) & (h <= 50) & (v < .97) & (s > .27) | ((h < 25) & (v < .47)), (20, .78, 1.08)),
         'lydia': ('lydia', None, None, lambda h, s, v: (s < .38) & (v < .86), (14, .42, .5)),
         'char': ('lady4', lambda h, s, v: (s > .16) & ((h < 50) | (h > 290)), (212, .17, .84), None, None, .3),
         'hurst': ('lady1', lambda h, s, v: (h > 160) & (h < 262) & (s > .18), (158, .66, .56), None, None),
         'kitty': ('partner', lambda h, s, v: (s > .1), (346, .36, 1.02), lambda h, s, v: (v < .8) & (s > .3) & ((h > 300) | (h < 32)) & ~((s > .42) & (v > .6)), (20, .6, 1.35), .3),
         'jones': ('gent3', lambda h, s, v: (h > 200) & (h < 262) & (v < .85), (230, .16, .5), lambda h, s, v: (s >= .57), (22, .34, .5)),
         'ladyc': ('mrslong', lambda h, s, v: (v > .12), (265, .14, .36), lambda h, s, v: ((h > 235) & (h < 335) & (s > .16)) | ((v > .72) & (s < .2)), (265, .1, .3), .33),   # black, with black plumes
         'anne': ('jane', lambda h, s, v: (s > .04), (42, .08, 1.12), lambda h, s, v: (s > .2) & ((v < .82) | (s > .56)), (44, .2, 1.45), .3),                                  # white, and very pale
         'georg': ('jane', lambda h, s, v: (s > .04), (200, .24, 1.02), lambda h, s, v: (s > .2) & ((v < .82) | (s > .56)), (32, .46, 1.12), .3),                               # blue, as at the piano
         'darcyw': ('darcy', lambda h, s, v: (v < .42) & (s < .5), (217, .6, 1.62), None, None),                                                                                # as he walks in the lane, in his blue coat
         'elizw': ('eliz', lambda h, s, v: (v > .52) | ((s < .3) & (v > .3)), (152, .42, .4), None, None, (.215, .405)),                                                         # and she, in her green spencer
         'goulding': ('gent1', None, None, lambda h, s, v: (v < .46) & ((h > 300) | (h < 25)), (40, .07, 1.9))}
def dressed(im, cloth, c, hair, hc, gown=9):   # gown: how far down she is all gown and gloves, though the silk be the colour of a cheek
    A = np.asarray(im).astype(float) / 255; R, G, B = A[..., 0], A[..., 1], A[..., 2]; mx, mn = A[..., :3].max(2), A[..., :3].min(2); d = mx - mn + 1e-9
    h = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60; s = d / (mx + 1e-9); y0, y1 = im.getbbox()[1], im.getbbox()[3]; row = (np.arange(A.shape[0])[:, None] - y0) / (y1 - y0)
    skin = (h > 5) & (h < 42) & (s > .18) & (s < .72) & (mx > .5); on = (A[..., 3] > .5) & (mx > .115); out = A.copy()
    for test, (hue, sat, val), where in ((cloth, c or (0, 0, 0), (row > .205) & (~skin | (row > gown)) if not isinstance(gown, tuple) else (row > gown[0]) & (row < gown[1])), (hair, hc or (0, 0, 0), row < .245)):
        if not test: continue
        m = on & where & test(h, s, mx); v = np.clip(mx * val, 0, 1); k = lambda n: (n + hue / 60) % 6; g = lambda n: v - v * sat * np.clip(np.minimum(k(n), 4 - k(n)), 0, 1); out[..., :3][m] = np.dstack([g(5), g(3), g(1)])[m]
    return Image.fromarray((out * 255).astype('uint8'), 'RGBA')
def frames(i):
    if i in DRESS: o, *w = DRESS[i]; return [dressed(f, *w) for f in drawn(o)]
    return drawn(i)
def drawn(i):
    if i in DYE: o, turn, tint = DYE[i]; return [dyed(f, turn, tint) for f in drawn(o)]
    fs = [Image.open(f'{R}{i}/r_{d}.png').convert('RGBA') for d in DIR]
    for d in ('south', 'east', 'north'):
        for n in range(6):
            p = f'{R}{i}/walking_{d}_{n}.png'; fs.append(Image.open(p).convert('RGBA') if os.path.exists(p) else fs[{'south': 0, 'east': 2, 'north': 4}[d]])
    return fs
def small(im, k, ax, ay, cw, ch):
    """brought down by whole areas, then given back a hard edge and a dark outline: it stays drawn, and does not go soft"""
    A = np.pad(np.asarray(im).astype(float), ((2, 2), (2, 2), (0, 0))); H, W = A.shape[:2]; Q = 4
    xs = np.clip((ax + 2 + (np.arange(cw * Q) / Q + .5 / Q - cw / 2) / k).astype(int), 0, W - 1); ys = np.clip((ay + 2 + (np.arange(ch * Q) / Q + .5 / Q - ch + 2) / k).astype(int), 0, H - 1)
    S = A[ys][:, xs]; on = (S[..., 3] > 127)[..., None]; f = lambda v: v.reshape(ch, Q, cw, Q, -1).sum((1, 3)); n = f(on.astype(float)); C = f(S[..., :3] * on) / np.maximum(n, 1); keep = n[..., 0] * 2 >= Q * Q
    # the drawing's own dark lines are worth more than their share, or eyes and seams are lost
    lum = S[..., :3].sum(2) * on[..., 0] + 999 * (~on[..., 0]); lo = lum.reshape(ch, Q, cw, Q).min((1, 3)); C *= np.where((lo < 110)[..., None], .9, 1.04)
    e = np.pad(keep, 1); edge = keep & ~(e[2:, 1:-1] & e[:-2, 1:-1] & e[1:-1, 2:] & e[1:-1, :-2]); C[edge] *= (.42, .40, .44)
    return Image.fromarray(np.dstack([np.clip(C, 0, 255), keep * 255]).astype('uint8'), 'RGBA')
def dyed(im, turn, tint=None):
    """the same guest in other clothes: only the cloth changes, never the face, the hands or the hair"""
    A = np.asarray(im).astype(float) / 255; R, G, B = A[..., 0], A[..., 1], A[..., 2]; mx, mn = A[..., :3].max(2), A[..., :3].min(2); d = mx - mn + 1e-9
    h = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60; sat = d / (mx + 1e-9); y0, y1 = im.getbbox()[1], im.getbbox()[3]
    skin = (h > 5) & (h < 42) & (sat > .18) & (sat < .72) & (mx > .5); body = (np.arange(A.shape[0])[:, None] > y0 + (y1 - y0) * .205) & (mx > .12) & ~skin & (A[..., 3] > .5)
    if tint: body &= sat < .35; h2 = np.full_like(h, tint[0]); s2 = np.full_like(h, tint[1])
    else: body &= sat > .14; h2 = (h + turn) % 360; s2 = sat * .8
    k = lambda n: (n + h2 / 60) % 6; g = lambda n: mx - mx * s2 * np.clip(np.minimum(k(n), 4 - k(n)), 0, 1); N = np.dstack([g(5), g(3), g(1)]); A[..., :3][body] = N[body]
    return Image.fromarray((A * 255).astype('uint8'), 'RGBA')
def box(ims):
    b = [i.getbbox() for i in ims]; return min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)
def noface(im, seed, y0=.045, y1=.185):
    """a face that will not come into focus: the skin runs smooth, and what eyes and mouth there were are dragged across it, differently in every drawing"""
    A = np.asarray(im).astype(float).copy(); bx = im.getbbox(); h = bx[3] - bx[1]; rnd = np.random.default_rng(seed); a, b = int(bx[1] + h * y0), int(bx[1] + h * y1) + 1
    R = A[a:b]; sk = (R[..., 3] > 127) & (R[..., 0] > 150) & (R[..., 0] > R[..., 2] + 22); 
    if sk.sum() < 12: return im
    ys, xs = np.nonzero(sk); L, Rr = np.percentile(xs, 4), np.percentile(xs, 96); T, B = ys.min() + a, ys.max() + a; cx, cy = (L + Rr) / 2, (T + B) / 2; rx, ry = (Rr - L) / 2 + 1.4, (B - T) / 2 + 1.2
    tone = np.median(R[sk][:, :3], 0) * .62 + np.array([176, 168, 156]) * .38; o = A.copy()
    for y in range(int(cy - ry), int(cy + ry) + 1):
        sh = int(rnd.integers(-2, 3)); 
        for x in range(int(cx - rx), int(cx + rx) + 1):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d > 1 or A[y, x, 3] < 128: continue
            w = [A[yy, xx, :3] for yy in range(y - 1, y + 2) for xx in range(x - 5 + sh, x + 6 + sh) if (xx - cx) ** 2 < rx * rx and T <= yy <= B and A[yy, xx, 3] > 127]
            m = np.mean(w, 0) if w else tone; c = tone * (.64 if d < .8 else .5) + m * (.36 if d < .8 else .42); c = c * (1.07 - .2 * d) * rnd.uniform(.95, 1.04) * (.93 if y % 3 == seed % 3 else 1); o[y, x, :3] = np.clip(c, 0, 255)
    return Image.fromarray(o.astype('uint8'), 'RGBA')
IDS += [i for i in DYE if DYE[i][0] in IDS]
IDS += [i for i in DRESS if i not in IDS]
for i in DYE: M[i] = M[DYE[i][0]]
for i in DRESS: M[i] = M[DRESS[i][0]]
share = lambda i: (1 if M[i].get('m') else .93) * TALL.get(i, 1)
all_, meta = {}, {'ids': IDS, 'sizes': SIZES, 'cells': [], 'tall': {}}
def sheet_of(s):
    cw, ch = int(s * .84) // 2 * 2 + 4, int(s * 1.16) + 4; sheet = Image.new('RGBA', (cw * 26, ch * len(IDS)))
    for r, i in enumerate(IDS):
        fs = all_[i]; b0 = fs[0].getbbox(); H = b0[3] - b0[1] - (9 if i in ('mrslong', 'ladyc') else 0); k = s * share(i) / H
        for n, f in enumerate(fs):
            b = f.getbbox(); grp = fs[:8] if n < 8 else fs[8 + (n - 8) // 6 * 6:14 + (n - 8) // 6 * 6]; g = box(grp)
            ax = (b[0] + b[2]) / 2 if n < 8 or i == 'nobody' and n < 14 else f.width / 2; sheet.paste(small(f, k, ax, g[3] - 1, cw, ch), (n * cw, r * ch))
    p = f'game/assets/img/cast_{s}.png'; sheet.quantize(255, method=2, dither=0).save(p, optimize=True); return s, sheet.size, os.path.getsize(p), [cw, ch]
if __name__ == '__main__':   # tools/make_faceless.py borrows the pieces above
    for i in IDS:
        fs = frames(i)
        if i == 'nobody': fs[8:14] = [fs[0]] * 6; fs = [noface(f.copy(), n * 7 + 3) for n, f in enumerate(fs)]   # he does not walk towards anybody; his face goes on without him
        all_[i] = fs
    from multiprocessing import get_context
    with get_context('fork').Pool(4) as P:
        for r in P.map(sheet_of, SIZES, chunksize=1): print(*r); meta['cells'].append(r[3])
    meta['tall'] = {i: round(share(i), 3) for i in IDS}
    open('game/js/cast_data.js', 'w').write('// made by tools/make_cast.py\nconst CAST_DATA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
