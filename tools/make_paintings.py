#!/usr/bin/env python3
"""The paintings bought for Chapters XI to XXII (assets/art26_manifest.json), put where the game looks for them; and the house cut open,
its linen-press and Elizabeth listening, for "Immediately Below". Each is one whole painting: the only things cut out of any of them are
the piles of linen, which are lifted out of the press they were painted in. They take the place of pictures that make_scenes2, make_scenes3,
make_bought3, make_g3_quarter and make_g3_shadow used to make: run it after those."""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, 'assets/raw/art/'); B = os.path.join(R, 'assets/raw/below/'); G = os.path.join(R, 'game/assets/img/')
op = lambda p: Image.open(p + '.png').convert('RGBA')
def full(src, dst): src.convert('RGB').save(G + dst + '.png', optimize=True); print(dst, src.size)
for s, d in (('pm_stairs', 'pem_hall'), ('pm_room', 'pem_breakfast'), ('pm_gallery', 'i_gallery'), ('pn_eliz', 'i_music_r'), ('pn_georg', 'i_music'),
             ('sm_rosings', 'i_smile'), ('sm_laugh_0', 'i_smile2'), ('br_two', 'bridge'), ('bw_press', 'bl_press'), ('bw_deep_0', 'linen'), ('qu_yellow_0', 'qu_room'), ('pm_glasses', 'pem_boy'), ('pm_water', 'pem_water'), ('pm_water2_0', 'pem_water2'), ('pm_music0_0', 'pem_music')): full(op(A + s), d)
# the door of the breakfast-room: its handle belongs on the side it opens from
d = op(A + 'pm_shut_0'); box = (44, 38, 171, 354); leaf = d.crop(box).transpose(Image.FLIP_LEFT_RIGHT); d.paste(leaf, box[:2]); full(d, 'pem_door')
# the same room, near to. The upper part of it was painted again, for the paper is yellow there and his mother's gown is rose; the foot of it is brought to the same light
a = np.asarray(op(A + 'pm_bread').convert('RGB')).astype(float); n = np.asarray(op(B + 'breadY1_0').convert('RGB')).astype(float); y, x = np.mgrid[:384, :216]
for c in range(3): u, v = a[190:256, :, c].ravel(), n[190:256, :, c].ravel(); k = np.polyfit(u, v, 1); a[..., c] = np.clip(a[..., c] * k[0] + k[1], 0, 255)
l = a.mean(-1); gown = (y > 299) & (l > 22) & (x < 19 + (y - 300) * .69); a[gown] = np.clip(np.stack([l * 1.22 + 12, l * .66, l * .68 + 4], -1), 0, 255)[gown]
m = np.random.default_rng(1).random((256, 216)) > np.clip((y[:256] - 238) / 18, 0, 1); a[:256][m] = n[m]
l = a.mean(-1); hair = (x < 9) & (y > 68) & (y < 122) & (l < 130) & (l > 30); a[hair] = np.clip(np.stack([l * 1.1 + 96, l * 1.1 + 92, l * 1.1 + 84], -1), 0, 255)[hair]  # powdered, as it is in the doorway
Image.fromarray(a.astype('uint8')).save(G + 'i_bread.png', optimize=True)
# and at the long windows, with the water between
p = op(G + 'pem_lady').convert('RGB') if not os.path.exists(B + 'lady_was.png') else op(B + 'lady_was').convert('RGB'); p.save(B + 'lady_was.png'); w = np.asarray(p).astype(float).copy(); n = np.asarray(op(B + 'lady2_0').convert('RGB')).astype(float)
yy, xx = np.mgrid[:240, :216]; k = np.clip((yy - 0) / 60, 0, 1)[..., None]; li = n.mean(-1, keepdims=True); sea = n * [.7, .84, .84] + [0, 20, 22]; pane = ((xx > 50) & (xx < 166))[..., None]; mix = np.where(pane, sea * .92 + li * [.02, .07, .07], n)
w[100:340] = np.where(pane, mix, w[100:340]); Image.fromarray(w.clip(0, 255).astype('uint8')).save(G + 'pem_lady.png', optimize=True)
# Lady Catherine's garden goes on: its foot is joined to its head
g = np.asarray(op(A + 'sd_garden').convert('RGB')).astype(float); s = 40; rng = np.random.default_rng(3); t = np.linspace(0, 1, s)[:, None]; m = nd.zoom(rng.random((s // 4, 54)), 4, order=0) * .7 + rng.random((s, 216)) * .3 < t
top = g[:s].copy(); tail = g[-s:]; out = g[:-s].copy(); out[:s] = np.where(m[..., None], top, tail); Image.fromarray(out.astype('uint8')).save(G + 'sd_lawn.png', optimize=True); print('sd_lawn', out.shape)
# ---- Immediately Below
hs = op(A + 'bw_house').convert('RGB'); hs.paste(op(B + 'bed1_0').convert('RGB'), (0, 64)); full(hs, 'bl_house')
pr = np.asarray(op(A + 'bw_press')).copy(); X = ((33, 111), (111, 184)); Y = ((29, 107), (113, 190), (194, 270), (276, 359)); info = []
for r, (y0, y1) in enumerate(Y):
    for c, (x0, x1) in enumerate(X):
        q = pr[y0:y1, x0:x1].copy(); dark = q[..., :3].max(-1) < 34; lab, n_ = nd.label(np.pad(dark, 1, constant_values=True)); bg = (lab == lab[0, 0])[1:-1, 1:-1]; on = nd.binary_dilation(~bg) ; lab, n_ = nd.label(~bg); big = 1 + np.argmax([(lab == i + 1).sum() for i in range(n_)]); keep = nd.binary_dilation(lab == big, iterations=1)
        q[..., 3] = keep * 255; q[keep & bg, :3] = (24, 15, 12); im = Image.fromarray(q); bb = im.getbbox(); im.crop(bb).save(G + f'bl_pile{r * 2 + c}.png', optimize=True); info.append([x0 + bb[0], y0 + bb[1], bb[2] - bb[0], bb[3] - bb[1]])
print('PILES =', info)
def strip(names, dst, size, take=None):
    fs = [f for n in names for f in sorted(glob.glob(B + n + '_*.png'), key=lambda f: int(f.split('_')[-1][:-4]))]; fs = [fs[i] for i in take] if take else fs
    st = Image.new('RGBA', (size * len(fs), size))
    for i, f in enumerate(fs): st.paste(op(f[:-4]), (i * size, 0))
    st.save(G + dst + '.png', optimize=True); print(dst, len(fs), st.getbbox())
strip(['walk1'], 'bl_walk', 112, range(12)); strip(['kneel1'], 'bl_kneel', 112, range(17))
# the parlour of the yellow house: what stands before her, from the new painting, by the old outline
from PIL import ImageDraw
m = Image.new('L', (216, 384)); ImageDraw.Draw(m).polygon([(0, 249), (11, 243), (86, 205), (150, 222), (152, 237), (164, 235), (164, 330), (120, 345), (0, 345)], fill=255); q = op(A + 'qu_yellow_0'); q.putalpha(m); q.save(G + 'qu_fg.png', optimize=True)
# somebody's hat: the good one, in the lake and in the drawer
h = op(G + 'se_hat'); b = h.getbbox(); h = h.crop(b)
for n in ('fi_hat', 'k_fishing'): w = Image.open(G + n + '.png'); k = min(w.width / h.width, w.height / h.height); q = h.resize((round(h.width * k), round(h.height * k)), Image.LANCZOS if k < 1 else Image.NEAREST); r = np.asarray(q).copy(); r[..., 3] = (r[..., 3] > 127) * 255; q = Image.fromarray(r); o = Image.new('RGBA', w.size, (0, 0, 0, 0)); o.paste(q, ((w.width - q.width) // 2, (w.height - q.height) // 2), q); o.save(G + n + '.png', optimize=True)
