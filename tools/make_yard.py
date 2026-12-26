"""Chapter XVI: the inn yard, its puddles, and the four post-horses. python3 tools/make_yard.py puddles  (then buys the boiling, once: tools/make_horse.py) ; python3 tools/make_yard.py game"""
import os, sys, json, glob; import numpy as np; from PIL import Image; from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; A = R + 'assets/raw/art/'; D = R + 'assets/raw/horse/'; O = R + 'game/assets/img/'
PUD = [(180, 350, 38, 13, 1), (335, 352, 40, 13, 2), (490, 350, 38, 13, 3)]  # across, down, half as wide, half as deep, which
def puddles():
    """Rain, lying where it would lie: in the seams first, with the yard upside down in it."""
    a = np.array(Image.open(A + 'hy_yard.png').convert('RGB')).astype(float); src = a.copy(); H, W = a.shape[:2]; lum = src.mean(2); low = nd.gaussian_filter(lum, 5); yy, xx = np.mgrid[0:H, 0:W]; allm = np.zeros((H, W), bool)
    for x, y, rx, ry, s in PUD:
        r = np.random.default_rng(s); n = nd.gaussian_filter(r.normal(size=(H, W)), (3.2, 7)); n /= n.std(); d = 1 - np.hypot((xx - x) / rx, (yy - y) / ry)
        m = d + n * .16 + (low - lum) / 160 > .12; m = nd.binary_opening(nd.binary_closing(m, iterations=1), iterations=1); lab, k = nd.label(m); size = nd.sum(m, lab, range(1, k + 1)); m = nd.binary_fill_holes(lab == 1 + int(np.argmax(size))); allm |= m
    ref = src[np.clip(302 - ((yy - 326) * 2.6).astype(int), 0, H - 1), np.clip(xx + (np.sin(yy * 1.1) * 1.4).astype(int), 0, W - 1)]  # what is over the water, in the water
    sky = np.clip((yy - 336) / 26, 0, 1)[..., None]; water = ref * .28 + np.array([70, 98, 122]) * (.62 + .5 * sky); edge = allm & ~nd.binary_erosion(allm); top = edge & ~np.roll(allm, 1, 0); foot = np.roll(allm, 1, 0) & ~allm
    a[allm] = water[allm]; a[edge] = water[edge] * .62; a[top] = a[top] * .7; a[foot] = np.minimum(255, src[foot] * 1.25 + 14)
    r = np.random.default_rng(4)
    for x, y, rx, ry, s in PUD:
        for _ in range(11):
            q, p = int(x + r.uniform(-.7, .7) * rx), int(y + r.uniform(-.6, .6) * ry); w = int(r.integers(3, 9)); g = [i for i in range(q, q + w) if allm[p, i] and not edge[p, i]]; a[p, g] = a[p, g] * .4 + np.array([186, 208, 220]) * .6
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); im.save(D + '../yard_wet.png'); Image.fromarray((allm * 255).astype('uint8')).save(D + '../yard_mask.png')
    for x, y, rx, ry, s in PUD: im.crop((x - 64, y - 78, x + 64, y + 34)).save(D + f'../wet{s}.png')
def coat(a, k):
    """The same horse in another skin: only the brown of him, and not the harness, the boy, or the boy's coat."""
    f = a.astype(float); r, g, b = f[..., 0], f[..., 1], f[..., 2]; l = r * .3 + g * .59 + b * .11
    m = (r - b > 22) & (g / np.maximum(r, 1) > .28) & (g / np.maximum(r, 1) < .69) & (r < 215) & (f[..., 3] > 60) & (r > 38); yy = np.arange(a.shape[0])[:, None]; xx = np.arange(a.shape[1])[None]; m &= (b > r * .2) | (r < 150) & ((yy > 78) | (xx > 98)); m &= ~((yy < 34) & (np.arange(a.shape[1])[None] < 100))
    t = {'grey': (l * 1.55 + 46, l * 1.58 + 48, l * 1.62 + 54), 'dark': (l * .92 + 6, l * .62 + 6, l * .5 + 8), 'chestnut': (l * 2.05 + 18, l * 1.22 + 6, l * .62 + 2)}[k]
    for i in range(3): f[..., i] = np.where(m, np.clip(t[i], 0, 255), f[..., i])
    return f.astype('uint8')
def frame(n):
    a = np.array(Image.open(D + n + '.png').convert('RGBA')); al = a[..., 3] > 60; lab, k = nd.label(al, np.ones((3, 3))); size = nd.sum(al, lab, range(1, k + 1)); a[lab != 1 + int(np.argmax(size))] = 0; return a  # and not the hurdle that was drawn in for him to go over
def sheet(names, skin, out):
    S = Image.new('RGBA', (160 * 8, 144 * -(-len(names) // 8)))
    for i, n in enumerate(names): a = frame(n); a = coat(a, skin) if skin else a; S.paste(Image.fromarray(a), (i % 8 * 160, i // 8 * 144))
    S.quantize(120, method=Image.Quantize.FASTOCTREE, dither=0).save(O + out + '.png', optimize=True); print(out, len(names), os.path.getsize(O + out + '.png'))
def game():
    im = Image.open(D + '../yard_wet.png').convert('RGB'); im.quantize(230, method=Image.Quantize.MEDIANCUT, dither=0).save(O + 'hy_yard.png', optimize=True); a = np.array(Image.open(A + 'hy_yard.png').convert('RGBA'))
    f = a[:112].astype(int); pane = (f[..., 0] - f[..., 2] > 42) & (np.arange(112)[:, None] > 19) & (np.arange(112)[:, None] < 92); pane = nd.binary_opening(nd.binary_closing(pane, np.ones((2, 2))), np.ones((3, 3))); g = a[:112].copy(); g[pane] = 0  # the window-bars, for people to walk behind
    Image.fromarray(g).quantize(60, method=Image.Quantize.FASTOCTREE, dither=0).save(O + 'hy_bars.png', optimize=True)
    al = np.array(Image.open(D + '../yard_mask.png')) > 0; B = Image.new('RGBA', (128 * 9, 64 * 3))
    for x, y, rx, ry, s in PUD:
        base = np.array(Image.open(D + f'../wet{s}.png').convert('RGB')).astype(int); m = al[y - 78:y + 34, x - 64:x + 64] if y + 34 <= 384 else np.pad(al[y - 78:384, x - 64:x + 64], ((0, y + 34 - 384), (0, 0)))
        near = nd.binary_dilation(m, iterations=2) | nd.binary_dilation(m, np.array([[0, 1, 0]] * 3 + [[0, 0, 0]] * 2, bool) if 0 else None, iterations=1); up = np.zeros_like(m)
        for d in range(0, 18): up |= np.roll(near, -d, 0)
        for i, k in enumerate(range(2, 11)):
            q = np.array(Image.open(D + f'seethe{s}_{k}.png').convert('RGB')).astype(int); d = np.abs(q - base).sum(2) > 26; keep = up & d; o = np.zeros((112, 128, 4), 'uint8'); o[..., :3] = q; o[..., 3] = keep * 255; o[~keep] = 0; B.paste(Image.fromarray(o[40:104]), (i * 128, (s - 1) * 64))
    B.quantize(80, method=Image.Quantize.FASTOCTREE, dither=0).save(O + 'hy_boil.png', optimize=True); st = ['bay1']; trot = [f'trot_{i}' for i in range(4, 16)]; rear = [f'rear_{i}' for i in range(1, 12)]
    for skin, out in ((None, 'hy_bay'), ('grey', 'hy_grey'), ('dark', 'hy_dark')): sheet(st + trot + rear, skin, out)
    sheet(st + [f'gallop_{i}' for i in range(8, 16)] + [f'jump_{i}' for i in range(2, 10)] + rear, 'chestnut', 'hy_chest')
if __name__ == '__main__': globals()[sys.argv[1]]()
