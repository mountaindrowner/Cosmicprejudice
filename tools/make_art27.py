#!/usr/bin/env python3
"""The pictures of Chapters XVIII to XXIII (assets/art27_manifest.json), put into the game with their small slips mended: whole pictures, nothing laid on them."""
import numpy as np, os
from PIL import Image
A = 'assets/raw/art/'; G = 'game/assets/img/'
def load(n): return np.array(Image.open(A + n + '.png').convert('RGB')).astype(int)
def edge(a): # a pale line the maker left round some of them
    for _ in range(2):
        for k, (e, i) in enumerate(((a[0], a[2]), (a[-1], a[-3]), (a[:, 0], a[:, 2]), (a[:, -1], a[:, -3]))):
            if (e.min(1) > 236).mean() > .6 and (i.min(1) > 236).mean() < .4: e[:] = i
    return a
def keep(n, a): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(G + n + '.png', optimize=True); print(n, a.shape[1], a.shape[0])
for src, to in dict(pc_kneel='pc_kneel', pc_bow='pc_bow', pc_small2='pc_small', dn_chair='dn_chair', dn_chair2_1='dn_chair2', en_jane='en_jane', sg_field='sg_field', lc_chaise3='lc_chaise', lc_wild='lc_wild', pr_stop='pr_stop', pr_yes='pr_yes',
                    br_bride='br_bride', wd_two='wd_two', gt_key='gt_key', rs_table='rosings_table', sl_salt='i_slip', pb_night_1='pem_ball', pb_water_1='pem_ball2', tw_water_0='pem_window', hunsford_bb2_1='hunsford_b').items(): keep(to, edge(load(src)))
# the red line round his wrist
a = edge(load('pc_guard'))
for y in range(174, 180): a[y, 164] = (214, 44, 40) if y % 2 == 0 else (164, 26, 30)
for y in range(180, 185): a[y, 163] = (176, 30, 32) if y < 183 else (120, 22, 26)
keep('pc_guard', a)
# the broken pane: no star in the hole
a = edge(load('i_pane3b_1')); s = a[70:98, 126:156]; s[s.min(2) > 150] = np.median(s.reshape(-1, 3)[s.reshape(-1, 3).max(1) < 60], 0); keep('i_pane3', a)
# the shadow of the house lies upon grass and not upon a carpet
a = edge(load('lc_shade')); yy, xx = np.mgrid[0:384, 0:216]; dark = (a.sum(2) < 260) & (yy > 200); base = np.median(a[215:262][dark[215:262]], 0); rng = np.random.RandomState(3); n = rng.rand(384, 216)
leaf = (a[..., 0] > a[..., 2] + 60) & (a[..., 0] > 120); a[dark & ~leaf & (yy > 232)] = base; b = dark & ~leaf & (yy > 232) & (n < .05); a[b] = base + np.array([8, 14, 4]); b2 = np.roll(b, 1, 0) & dark & ~leaf; a[b2] = base + np.array([4, 8, 2])
keep('lc_shade', a)
# Mrs. Bennet in her own purple
a = edge(load('nf_day')); s = a[140:220, 10:66].copy(); r, g, b = s[..., 0], s[..., 1], s[..., 2]; m = (r > g + 9) & (g > b + 4) & (r < 190) & (np.arange(80)[:, None] > 24) & (np.abs(np.arange(56)[None] - 24) < 17); hand = (r > 175) & (g > 120); l = s.mean(2)
s[m & ~hand] = np.stack([l * 1.12 + 6, l * .72, l * 1.25 + 10], 2)[m & ~hand]; a[140:220, 10:66] = s; keep('nf_day', a)
# the lane in October
a = np.array(Image.open(A + '../lane_green.png').convert('RGB')).astype(float) if os.path.exists(A + '../lane_green.png') else np.array(Image.open(G + 'lane.png').convert('RGB')).astype(float)
if not os.path.exists(A + '../lane_green.png'): Image.open(G + 'lane.png').save(A + '../lane_green.png')
r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = np.clip((g - np.maximum(r * .94, b)) / 14, 0, 1)[..., None]; l = a.mean(2, keepdims=True); gold = l * np.array([1.36, 1.08, .6]); y = np.linspace(1, 0, 384)[:, None, None]
a = a * (1 - k * .85) + gold * k * .85; a = a * (np.array([1.08, 1.02, .94]) + y * np.array([.1, .03, -.06])); keep('lane', a)
# for the walk home: the evening, and what grows in it
a = load('wi_sky'); keep('wi_sky', a)
for i in range(4): Image.open(A + f'au_trees_{i}.png').convert('RGBA').save(G + f'au_tree{i}.png', optimize=True)
# Mr. Bingley and his gun, Mr. Darcy, and the dog
for i in range(4): Image.open(A + f'sg_man_{i}.png').convert('RGBA').save(G + f'sg_man{i}.png', optimize=True); Image.open(A + f'sg_dog_{i}.png').convert('RGBA').save(G + f'sg_dog{i}.png', optimize=True)
# her arm: long in the water, and so a little green
d = np.array(Image.open(A + 'au_arm2.png').convert('RGBA')).astype(float); r, g, b = d[..., 0], d[..., 1], d[..., 2]; l = d[..., :3].mean(2); yy = np.arange(256)[:, None] * np.ones((1, 64)); skin = (yy > 128) & (l > 40)
d[skin, :3] = np.stack([l * .87 + 4, l * .95 + 4, l * .9 + 4], 2)[skin]; silk = (yy <= 128) & (r > b + 14); d[silk, :3] = np.stack([l * 1.12 + 8, l * .74 + 4, l * .88 + 12], 2)[silk]; d[..., 3] = np.where(d[..., 3] > 128, 255, 0)
Image.fromarray(np.clip(d, 0, 255).astype('uint8'), 'RGBA').save(G + 'rm_arm.png', optimize=True)
