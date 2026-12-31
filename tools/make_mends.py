#!/usr/bin/env python3
"""Mendings to paintings we have, found by the four readers: the lady's window, whose bars had gone the colour of the sea; people who were one colour in the painting and
another in their portraits; the inn, which had the sun in it while it rained in the yard; Pemberley in its own stone; Mrs. Bennet's bed, out of the house cut open.
Each is made from the picture as it was, which is kept in assets/raw/mends. Run it last of all the picture tools."""
import os, shutil
import numpy as np
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, 'game/assets/img/'); K = os.path.join(R, 'assets/raw/mends/'); B = os.path.join(R, 'assets/raw/below/')
def was(n):
    if not os.path.exists(K + n + '.png'): shutil.copy(G + n + '.png', K + n + '.png')
    return np.asarray(Image.open(K + n + '.png').convert('RGB')).astype(float).copy()
def save(a, n): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(G + n + '.png', optimize=True); print(n)
def poly(shape, *ps):
    m = Image.new('L', (shape[1], shape[0]), 0)
    for p in ps: ImageDraw.Draw(m).polygon(p, fill=255)
    return np.asarray(m) > 0
lum = lambda a: a @ np.array([.3, .59, .11])
rng = np.random.default_rng(4)
# the lady: only the glass is under water. The bars and the frame are wood
p = np.asarray(Image.open(B + 'lady_was.png').convert('RGB')).astype(float).copy(); n = p.copy(); n[100:340] = np.asarray(Image.open(B + 'lady2_0.png').convert('RGB')).astype(float); li = n.mean(-1, keepdims=True); sea = n * [.7, .84, .84] + [0, 20, 22]; mix = sea * .92 + li * [.02, .07, .07]
for y0, y1, x0, x1 in ((100, 118, 52, 164), (124, 186, 52, 164), (196, 260, 51, 165), (264, 328, 51, 165)):
    for a, b in ((x0, 107), (111, x1)):
        q = np.s_[y0:y1, a:b]; k = np.ones((y1 - y0, b - a, 1))
        if y0 == 100: k = np.where(li[q] > 140, 1, np.clip((np.arange(y1 - y0) + 1) / (y1 - y0), 0, 1)[:, None, None] > rng.random((y1 - y0, b - a, 1)) * .8 + .1) * 1.
        p[q] = mix[q] * k + p[q] * (1 - k)
save(p, 'pem_lady')
# Miss Darcy's hair is brown
a = was('i_music'); m = poly(a.shape, [(44, 160), (54, 156), (66, 160), (69, 170), (62, 176), (56, 186), (52, 196), (47, 206), (40, 211), (35, 206), (35, 196), (41, 180)]); l = lum(a); hair = m & (a[..., 0] - a[..., 2] > 12) & (a[..., 1] > a[..., 0] * .8) & (l > 35)
a[hair] = np.stack([l * .5 + 5, l * .37 + 4, l * .28 + 5], -1)[hair]; save(a, 'i_music')
# Mr. Darcy's coat is blue, at dinner too
a = was('dn_chair'); l = lum(a); m = poly(a.shape, [(120, 172), (131, 164), (140, 170), (150, 182), (153, 196), (150, 206), (112, 206), (112, 186)]) & (l < 78) & (a[..., 0] - a[..., 2] < 34); a[m] = np.stack([l * .55 + 3, l * .72 + 5, l * 1.12 + 11], -1)[m]; save(a, 'dn_chair')
# Mr. Gardiner has no hair on the top of his head; and the house behind him is of the same stone as it is from across the lake
for f in ('pem_water', 'pem_water2'):
    a = was(f); l = lum(a); house = np.zeros(l.shape, bool); house[78:119, 122:200] = True; house &= (a[..., 0] > a[..., 1] * 1.02) & (a[..., 0] > a[..., 2] * 1.05); a[house] = np.stack([l * .93 + 4, l * .94 + 6, l * .9 + 4], -1)[house]
    top = np.zeros(l.shape, bool); top[104:110, 53:62] = True; top &= (l > 120) & (abs(a[..., 0] - a[..., 2]) < 40); a[top] = np.stack([l * .5 + 128, l * .5 + 82, l * .45 + 58], -1)[top]; save(a, f)
# it rains at Lambton
a = was('lambton_inn'); l = lum(a)[..., None]; k = np.clip((l - 90) / 130, 0, 1); q = a * (1 - .34) + l * .34; q = q * (1 - k * .3) + k * .3 * 120; q = q * [.86, .94, 1.04]; save(q * .92, 'lambton_inn')
# Elizabeth's head comes out from under the buttons: there is more wall above her
a = was('i_listen'); o = np.zeros_like(a); D = 26; o[D:] = a[:-D]; up = a[1:D + 1][::-1].copy(); hold = np.repeat(a[1:3].mean(0, keepdims=True), D, 0) + rng.normal(0, 2, (D, a.shape[1], 1)); side = np.arange(a.shape[1]) > 148; up[:, side] = hold[:, side]; up[:, 150:176] = np.stack([a[2:28, 176 + (i * 5) % 9] * (1 + .1 * np.cos((i - 14) / 26 * np.pi)) for i in range(26)], 1); o[:D] = up; save(o, 'i_listen')
# Mrs. Bennet in bed: the top of the house in "Immediately Below", twice as near
save(np.asarray(Image.open(G + 'bl_house.png').convert('RGB').crop((12, 16, 120, 208)).resize((216, 384), Image.NEAREST)).astype(float), 'mrsb_bed')
