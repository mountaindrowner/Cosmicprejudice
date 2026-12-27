#!/usr/bin/env python3
"""Above a Quarter of an Hour: the parlour from Lydia's seat, at every hour, and who is in the chair (assets/art28_manifest.json).
The room was painted by day, at sunset and at night; the person in the chair by day and (in full) at night. What he looks like in the lights he was not painted in
is his own picture times what that light did to the wall and the chair about him."""
import os, sys, numpy as np
from PIL import Image, ImageFilter
R = 'assets/raw/art/'; G = 'game/assets/img/'
def op(n): p = R + n + '.png'; return np.array(Image.open(p if os.path.exists(p) else R + n + '_0.png').convert('RGB')).astype(float)
def blur(v, k):
    for ax in (0, 1):
        q = np.pad(v, [(k, k) if a == ax else (0, 0) for a in range(3)], mode='edge'); v = sum(np.take(q, range(d, d + v.shape[ax]), ax) for d in range(2 * k + 1)) / (2 * k + 1)
    return v
def save(a, n): Image.fromarray(a.clip(0, 255).astype('uint8')).save(G + n + '.png', optimize=True)
day, dusk, night, coat = op('qs_day'), op('qs_dusk'), op('qs_night'), op('qs_coat')
def lit(a, light, amb):
    him = (np.abs(a - day).max(2) > 26).astype('uint8') * 255; him = np.array(Image.fromarray(him).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(3)))[..., None] > 0
    g = blur(light, 9) / np.maximum(blur(day, 9), 8); g = blur(g, 7); return np.where(him, a * g * amb[0] + np.array(amb[1:]), light)
if __name__ == '__main__':
    coatn = lit(coat, night, (1.0, 4, 8, 20)); coatd = lit(coat, dusk, (1.0, 16, 6, 4)); t = coatd[241:274, 52:164]; d_ = t.mean(2); k_ = np.array(Image.fromarray(d_.clip(0, 255).astype('uint8')).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(5))).astype(float); hold = (np.abs(coat - day).max(2)[241:274, 52:164] > 26); t *= np.where(hold, 1, np.minimum(1, (k_ + 1) / (d_ + 1)))[..., None]
    Image.fromarray(coatn.clip(0, 255).astype('uint8')).save(R + 'qs_coatn_src.png')
    for n, a in (('qs_day', day), ('qs_dusk', dusk), ('qs_night', night), ('qs_coat', coat), ('qs_coat_dusk', coatd), ('qs_papa', op('qs_papa'))): save(a, n)
    if os.path.exists(R + 'qs_who_0.png'): save(op('qs_who'), 'qs_who')
    # the cards, the gloves, her hand, and what she plays for: each cut out whole along its own edge
    def pieces(n, least):
        a = np.array(Image.open(R + n + '.png').convert('RGBA')); m = a[..., 3] > 60; lab = np.zeros(m.shape, int); out = []; k = 0
        for y0, x0 in zip(*np.nonzero(m)):
            if lab[y0, x0]: continue
            k += 1; todo = [(y0, x0)]; lab[y0, x0] = k; c = 0; y1 = y0; x1 = x2 = x0
            while todo:
                y, x = todo.pop(); c += 1; y1 = max(y1, y); x1 = min(x1, x); x2 = max(x2, x)
                for v in range(-1, 2):
                    for u in range(-1, 2):
                        if 0 <= y + v < m.shape[0] and 0 <= x + u < m.shape[1] and m[y + v, x + u] and not lab[y + v, x + u]: lab[y + v, x + u] = k; todo.append((y + v, x + u))
            if c > least: b = a[y0:y1 + 1, x1:x2 + 1].copy(); b[lab[y0:y1 + 1, x1:x2 + 1] != k] = 0; b[..., 3] = np.where(b[..., 3] > 60, 255, 0); out.append((y0, x1, b))
        return out
    c = pieces('qs_cards', 900); assert len(c) == 9, len(c); c.sort(key=lambda p: (round(p[0] / 100), p[1]))
    for (y, x, b), n in zip(c, ('queen', 'officer', 'fish', 'bonnet', 'key', 'house', 'clock', 'blank', 'back')): Image.fromarray(b).save(G + 'qs_' + n + '.png', optimize=True)
    c = pieces('qs_hands', 200); print([(y, x, b.shape) for y, x, b in c]); c.sort(key=lambda p: (p[0] > 100, p[0] > 230, p[1])); assert len(c) == 7, len(c)
    for (y, x, b), n in zip(c, ('glove_l', 'glove_r', 'hand', 'fan', 'ribbon', 'locket', 'purse')): Image.fromarray(b).save(G + 'qs_' + n + '.png', optimize=True)
    save(np.array(Image.open(R + 'qs_coatn_src.png').convert('RGB')).astype(float), 'qs_coat_night')
    # the fishes of the third part of the evening (Mr. Gardiner Goes Fishing)
    c = pieces('fi_kin', 1500); c.sort(key=lambda p: p[0]); assert len(c) == 3, len(c)
    for (y, x, b), n in zip(c, ('fi_kin0', 'fi_kin1', 'fi_kin2')): Image.fromarray(b).save(G + n + '.png', optimize=True); print(n, b.shape)
    a = np.array(Image.open(R + 'fo_odd_0.png').convert('RGBA')); a[..., 3] = np.where(a[..., 3] > 60, 255, 0); im = Image.fromarray(a); im = im.crop(im.getbbox()); im.save(G + 'fi_odd.png', optimize=True); print('fi_odd', im.size)
