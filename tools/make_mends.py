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

# ---------- Chapters I to XII ----------
# the carpet at the assembly is red wherever else it is seen
a = was('assembly_carpet'); l = lum(a); m = poly(a.shape, [(0, 166), (108, 166), (172, 262), (170, 272), (128, 306), (90, 340), (52, 356), (0, 362)]) & (a[..., 1] > a[..., 0] * .93) & (a[..., 2] < a[..., 1] * 1.02) & (l < 135); a[m] = np.stack([l * 1.12 + 8, l * .42 + 2, l * .4 + 3], -1)[m]; save(a, 'assembly_carpet')
# "A hand was feeling its way": one
a = was('g_hand'); l = lum(a); from scipy import ndimage as nd
box = np.zeros(l.shape, bool); box[195:235, 86:140] = True; h = box & (l > 44) & (abs(a[..., 0] - a[..., 2]) < 26); h = nd.binary_dilation(h, iterations=3) & box; yy, xx = np.mgrid[:384, :216]; src = a[np.minimum(383, yy + 42), np.minimum(215, xx + 19)]; gap = yy < 209 - (xx - 88) * .2; a[h] = np.where(gap[..., None], [7., 6, 9], src * .92)[h]; save(a, 'g_hand')
# it is Mrs. Bennet who is stirring the fire
a = was('i_fire'); l = lum(a); g = poly(a.shape, [(52, 130), (60, 118), (72, 118), (84, 128), (96, 142), (98, 160), (112, 192), (100, 212), (96, 214), (98, 280), (104, 318), (60, 332), (16, 322), (20, 300), (26, 215), (28, 182), (38, 154)]) & ~poly(a.shape, [(96, 194), (126, 192), (126, 212), (98, 214)]) & (a[..., 0] > a[..., 1] + 9) & (np.mgrid[:384, :216][0] < 322); sat = a.max(-1) - a.min(-1)
a[g] = np.stack([l * .9 + 6, l * .72 + 4, l * .98 + 12], -1)[g]; c = poly(a.shape, [(82, 92), (96, 78), (112, 76), (128, 90), (128, 102), (112, 104), (92, 118), (84, 112)]) & (l > 60) & (sat < 90); a[c] = (a * [.86, .76, .98])[c]; save(a, 'i_fire')
# twenty more windows, and the sun rising through some of them
a = was('rosings_table'); im = Image.fromarray(a.astype('uint8')); d = ImageDraw.Draw(im); X0, X1, Y0, Y1, CX, CY, N = 71, 146, 53, 127, 108.5, 92, 10
z = lambda i: 1 / (1 + i * .34); at = lambda x, y, k: (CX + (x - CX) * k, CY + (y - CY) * k)
d.polygon([(X0, Y0), (X1, Y0), at(X1, Y0, z(N)), at(X0, Y0, z(N))], fill=(46, 36, 28)); d.polygon([(X0, Y1), (X1, Y1), at(X1, Y1, z(N)), at(X0, Y1, z(N))], fill=(24, 58, 36))
for k in range(5): d.line([(X0 + 7 + k * 15, Y1), at(X0 + 7 + k * 15, Y1, z(N))], fill=(34, 72, 46))
for side, x in ((0, X0), (1, X1)):
    d.polygon([(x, Y0), (x, Y1), at(x, Y1, z(N)), at(x, Y0, z(N))], fill=(74, 26, 24))
    for i in range(N):
        k0, k1 = z(i + .16), z(i + .8); sun = (i + side * 2) % 3 == 1; t, b = Y0 + 9, Y1 - 13; q = lambda p, t, b, k0, k1: [at(x, t, k0), at(x, t, k1), at(x, b, k1), at(x, b, k0)]
        d.polygon(q(0, t - 2, b + 2, z(i + .1), z(i + .86)), fill=(140, 104, 56)); n = 8
        for j in range(n):
            u0, u1 = t + (b - t) * j / n, t + (b - t) * (j + 1) / n; v = j / (n - 1); d.polygon(q(0, u0, u1, k0, k1), fill=tuple(int(c) for c in (np.array([250, 214, 140]) * v + np.array([206, 120, 92]) * (1 - v))) if sun else tuple(int(c) for c in (np.array([44, 60, 88]) * v + np.array([24, 32, 56]) * (1 - v))))
        for j in (1, 2): d.line([at(x, t + (b - t) * j / 3, k0), at(x, t + (b - t) * j / 3, k1)], fill=(92, 66, 36))
        km = z(i + .46); d.line([at(x, t, km), at(x, b, km)], fill=(92, 66, 36))
        if sun: d.polygon([at(x, Y1, k0), at(x, Y1, k1), at(CX + (x - CX) * .35, Y1, k1), at(CX + (x - CX) * .35, Y1, k0)], fill=(120, 104, 60))
e0, e1 = at(X0, Y0, z(N)), at(X1, Y1, z(N)); d.rectangle([e0, e1], fill=(20, 14, 14))
n = np.asarray(im).astype(float); o = a.copy(); o[Y0:Y1, X0:X1] = n[Y0:Y1, X0:X1]; keep = np.zeros(l.shape, bool); keep[117:128, 100:118] = True; keep &= (a[..., 0] > a[..., 1] + 4); o[keep] = a[keep]; save(o, 'rosings_table')
# every pane fell in
a = was('i_pane3'); b = a.copy(); a[124:187, 112:165] = b[124:187, 52:105][:, ::-1]; q = b[57:118, 112:165][:, ::-1]; moon = np.hypot(np.mgrid[57:118, 52:105][1] - 62, np.mgrid[57:118, 52:105][0] - 66) < 12.5; moon &= lum(q) < 120; q = q.copy(); q[moon] = b[57:118, 52:105][moon]; a[57:118, 52:105] = q; save(a, 'i_pane3')
# Lady Catherine is in black, and Mr. Darcy has eyes
a = was('i_music_r'); l = lum(a); m = np.zeros(l.shape, bool); m[104:129, 22:50] = True; m &= (l > 95) & (sat := a.max(-1) - a.min(-1)) .__lt__(95); a[m] = np.stack([l * .24 + 6, l * .23 + 6, l * .27 + 8], -1)[m]; g = poly(a.shape, [(26, 144), (38, 140), (48, 144), (52, 160), (50, 170), (64, 200), (30, 204), (32, 172), (24, 160)]) & (l < 110) & (a[..., 0] - a[..., 2] < 60); a[g] = np.stack([l * .62, l * .6, l * .72 + 3], -1)[g]
SK = [226, 158, 112]; D_ = [38, 26, 24]; WH = [226, 214, 200]
for x0, x1 in ((91, 96), (99, 104)):
    a[129:134, x0:x1] = SK; a[129, x0:x1] = D_; a[131, x0:x1] = [WH, D_, D_, WH, SK] if x0 == 91 else [SK, WH, D_, D_, WH]; a[132, x0 + 1:x1 - 1] = [190, 122, 88]
save(a, 'i_music_r')
# Charlotte's gown is grey-blue, whoever's apron is over it
for f, ps in (('i_tied', [[(0, 0), (216, 0), (216, 190), (188, 170), (166, 122), (172, 48), (48, 42), (56, 110), (30, 160), (0, 180)], [(0, 340), (216, 340), (216, 384), (0, 384)]]), ('i_parcel', [[(0, 0), (216, 0), (216, 150), (196, 130), (172, 108), (170, 0), (52, 0), (60, 60), (62, 100), (28, 118), (0, 110)], [(0, 340), (216, 340), (216, 384), (0, 384)]])):
    a = was(f); l = lum(a); s_ = a.max(-1) - a.min(-1); m = poly(a.shape, *ps) & (l < 88) & (s_ < 34) & (l > 13); a[m] = np.stack([l * 1.25 + 44, l * 1.35 + 52, l * 1.45 + 62], -1)[m]; save(a, f)
a = was('i_ribbon'); l = lum(a); m = (l > 60) & ~poly(a.shape, [(68, 0), (178, 0), (176, 30), (160, 46), (130, 54), (96, 52), (76, 38)], [(102, 148), (116, 138), (136, 142), (152, 152), (166, 168), (190, 184), (186, 224), (150, 222), (120, 210), (100, 176)]) & (a[..., 0] - a[..., 2] > 26); a[m] = (a * [.74, .82, .93])[m]; save(a, 'i_ribbon')
# there is snow in the lane, and the ponies are dark, as they are when we come up to them
a = was('phaeton'); l = lum(a)[..., None]; q = a * .3 + l * .7; y = np.mgrid[:384, :216][0][..., None]; k = np.clip((l - 58) / 70, 0, 1) * np.clip((y - 150) / 40, 0, 1); q = q * (1 - k) + (l * .55 + 118) * np.array([.97, 1, 1.03]) * k; p = poly(a.shape, [(106, 200), (128, 196), (134, 190), (164, 188), (168, 204), (156, 230), (138, 242), (112, 234)])[..., None] & (l > 48); q = np.where(p, l * .42 + 12, q); save(q, 'phaeton')

# the chair which is to be pushed in at Rosings: the one at the near end of that very table, and the floor and the table's edge where it stood. Chair above, floor below, 80 wide and 96 high each
a = was('rosings_table'); X, Y = 68, 246; c = a[Y:Y + 96, X:X + 80].copy(); l = lum(c); yy, xx = np.mgrid[:96, :80]; red = c[..., 0] > c[..., 1] * 1.5
rail = poly(c.shape, [(18, 8), (24, 6), (34, 7), (39, 5), (46, 7), (58, 6), (62, 8), (62, 12), (18, 12)]); splat = poly(c.shape, [(26, 10), (54, 10), (49, 17), (47, 36), (33, 36), (31, 17)]); posts = ((xx >= 21) & (xx <= 24) | (xx >= 55) & (xx <= 58)) & (yy >= 10) & (yy < 26)
low = poly(c.shape, [(20, 24), (60, 24), (60, 46), (76, 49), (76, 56), (60, 56), (60, 90), (50, 90), (50, 59), (29, 59), (29, 90), (20, 90), (20, 56), (3, 56), (3, 49), (20, 46)]) & (np.abs(c - np.array([66, 67, 59])).sum(-1) > 30) & ((l < 36) | (c[..., 0] > c[..., 1] * 1.22)) & (yy >= 24)
keep = (rail & (l < 90)) | splat | posts | low; lab, n = nd.label(keep); keep = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1
clean = c.copy(); gone = nd.binary_dilation(keep, iterations=2)
for y in range(96):
    if y < 13: v = np.resize(a[Y + y, 146:152], (80, 3))
    elif y < 24: v = np.resize(a[Y + y, 72:80], (80, 3))
    else: v = np.tile(np.array([66., 67, 59]), (80, 1))
    clean[y] = np.where(gone[y][:, None], v, c[y])
clean[5:9, 27:51] = np.where(((xx[5:9, 27:51] - 38.5) / 12.5) ** 2 + ((yy[5:9, 27:51] - 3) / 5.4) ** 2 <= 1, 1, 0)[..., None] * np.array([206., 190, 150]) + np.where(((xx[5:9, 27:51] - 38.5) / 12.5) ** 2 + ((yy[5:9, 27:51] - 3) / 5.4) ** 2 <= 1, 0, 1)[..., None] * clean[5:9, 27:51]
out = np.zeros((192, 80, 4), 'uint8'); out[:96, :, :3] = np.where(keep[..., None], c, 0); out[:96, :, 3] = keep * 255; out[96:, :, :3] = clean; out[96:, :, 3] = 255; Image.fromarray(out).save(f'{G}/mn_chair.png'); print('mn_chair')
