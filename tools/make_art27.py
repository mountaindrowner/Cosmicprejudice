#!/usr/bin/env python3
"""The pictures of Chapters XVIII to XXIII (assets/art27_manifest.json), put into the game with their small slips mended: whole pictures, nothing laid on them."""
import numpy as np, os
from PIL import Image, ImageFilter
A = 'assets/raw/art/'; G = 'game/assets/img/'
def load(n): return np.array(Image.open(A + n + '.png').convert('RGB')).astype(int)
def edge(a): # a pale line the maker left round some of them
    for _ in range(2):
        for k, (e, i) in enumerate(((a[0], a[2]), (a[-1], a[-3]), (a[:, 0], a[:, 2]), (a[:, -1], a[:, -3]))):
            if (e.min(1) > 236).mean() > .6 and (i.min(1) > 236).mean() < .4: e[:] = i
    return a
def keep(n, a): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(G + n + '.png', optimize=True); print(n, a.shape[1], a.shape[0])
# Mr. Darcy came back from London with grey at his temples, and has it in every picture after: only hairs that are there already, and only some of them
def grey(a, *boxes, k=1.):
    for x0, y0, x1, y1 in boxes:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                c = a[y, x]
                if c.max() > 98 or c.max() - c.min() > 44: continue
                e = ((x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 1.2)) ** 2 + ((y - (y0 + y1) / 2) / ((y1 - y0) / 2 + 1.2)) ** 2; l = c.mean()
                if e >= 1 or l < 16: continue
                f = min(.62, (1 - e) ** .7 * (.3 + l / 95)) * (1 if (x + 2 * y) % 5 not in (0, 1) else .35) * k; a[y, x] = c * (1 - f) + np.array([150, 144, 142]) * f
    return a
# autumn: what was green is turned, a tree at a time and a branch at a time
def autumn(n, a, k=1., leave=(), trees=()): # trees: where the leaves are; elsewhere the grass is only a little gone
    rng = np.random.RandomState(n); h, w = a.shape[:2]; big = np.array(Image.fromarray((rng.rand(h // 26 + 2, w // 26 + 2) * 255).astype('uint8')).resize((w, h), 2)) / 255.; small = np.array(Image.fromarray((rng.rand(h // 6 + 2, w // 6 + 2) * 255).astype('uint8')).resize((w, h), 0)) / 255.; t = np.clip(big * .75 + small * .4 - .1, 0, 1)[..., None]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.clip((g - np.maximum(r * .95, b * 1.02)) / 12, 0, 1)
    for x0, y0, x1, y1 in leave: m[y0:y1, x0:x1] = 0
    l = a.mean(2, keepdims=True); wood = np.zeros((h, w), bool)
    for x0, y0, x1, y1 in trees: wood[y0:y1, x0:x1] = True
    wood &= l[..., 0] < 128; t = np.where(wood[..., None], t, .2); m = np.where(l[..., 0] > 172, 0, m); to = np.where(t < .34, l * np.array([1.12, 1.1, .62]), np.where(t < .7, l * np.array([1.46, 1.08, .46]), l * np.array([1.5, .88, .46]))); m = m[..., None] * k; return a * (1 - m) + to * m
for src, to in dict(pc_small2='pc_small', en_jane='en_jane', sg_field='sg_field', lc_wild='lc_wild',
                    br_bride='br_bride', rs_table='rosings_table', pb_night_1='pem_ball', pb_water_1='pem_ball2', tw_water_0='pem_window', hunsford_bb2_1='hunsford_b').items(): keep(to, edge(load(src)))
# the red line round his wrist
a = edge(load('pc_guard'))
for y in range(174, 180): a[y, 164] = (214, 44, 40) if y % 2 == 0 else (164, 26, 30)
for y in range(180, 185): a[y, 163] = (176, 30, 32) if y < 183 else (120, 22, 26)
for y in range(163, 180): # and the lace at his neck, which had come out in specks
    for x in range(109, 120):
        w = a[y - 1:y + 2, x - 1:x + 2].reshape(-1, 3)
        if abs(a[y, x].sum() - np.median(w.sum(1))) > 90: o = w[np.argsort(w.sum(1))[4]]; a[y, x] = o
keep('pc_guard', grey(a, (104, 151, 108, 161)))
for n, bs in dict(dn_chair=[(121, 146, 124, 155), (135, 146, 137, 154)], dn_chair2=[(121, 146, 124, 155), (135, 146, 137, 154)], pr_stop=[(64, 130, 71, 141)], pr_yes=[(92, 111, 101, 124)], wd_two=[(161, 139, 164, 149), (176, 139, 179, 149)], gt_key=[(150, 166, 156, 174)]).items():
    keep(n, grey(edge(load(dict(dn_chair2='dn_chair2_1').get(n, n))), *bs))
keep('pc_small', grey(edge(load('pc_small2')), (72, 186, 79, 199)))
# a scrap of somebody's napkin, cut in half by the edge of the salt's table
a = load('sl_salt'); a = edge(a); brown, shade = a[150, 190].copy(), a[200, 190].copy()
for y in range(157, 203):
    for x in range(197, 216):
        if x < np.interp(y, [168, 173, 180, 190, 202], [190, 199, 203.5, 206, 205.5]): a[y, x] = shade
        elif x >= 198: a[y, x] = brown
keep('i_slip', a)
# her ribbon is of grey worsted, and was painted red
a = edge(load('pc_kneel')); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (r > g * 1.9) & (r > b * 1.7) & (r > 60) & (np.arange(384)[:, None] > 165) & (np.arange(384)[:, None] < 262); l = r[m] * .92 + 14; a[m] = np.stack([l * 1.0, l * 1.0, l * 1.02], 1); keep('pc_kneel', a)
# he is dressed for the ball as he was a minute ago: in black to his shoes
a = edge(load('pc_bow')); s = a[238:272, 56:84]; l = s.mean(2); m = (l > 96) & (s[..., 0] - s[..., 2] < 62) & (np.abs(np.arange(28)[None] - 11) < 9); s[m] = np.stack([l * .13 + 5, l * .13 + 5, l * .16 + 8], 2)[m]; keep('pc_bow', grey(a, (92, 144, 99, 151)))
# Lady Catherine came in October
keep('lc_chaise', autumn(7, edge(load('lc_chaise3')).astype(float), .9, [(59, 169, 83, 200)], [(0, 0, 70, 134), (146, 0, 216, 134)]))
# the broken pane: no star in the hole
a = edge(load('i_pane3b_1')); s = a[70:98, 126:156]; s[s.min(2) > 150] = np.median(s.reshape(-1, 3)[s.reshape(-1, 3).max(1) < 60], 0); keep('i_pane3', a)
# the shadow of the house, and the lawn it lies upon, each by itself: it comes round the corner, and is sent back again
a = edge(load('lc_shade')); yy, xx = np.mgrid[0:384, 0:216]; dark = (a.sum(2) < 262) & (yy >= 88); leaf = (a[..., 0] > a[..., 2] + 60) & (a[..., 0] > 120) & (yy > 214); body = np.zeros((384, 216), bool); todo = [(108, 330)]
while todo: # the one shadow, and not the dark tufts beside it
    x, y = todo.pop()
    if 0 <= x < 216 and 88 <= y < 384 and not body[y, x] and dark[y, x]: body[y, x] = True; todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y - 1), (x - 1, y - 1)]
solid = np.array(Image.fromarray((body * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 0; solid = np.where(yy < 205, body, solid); most = np.array(Image.fromarray((body * 255).astype('uint8')).filter(ImageFilter.BoxBlur(3))) > 140; solid |= leaf & most; solid &= yy >= 88
near = np.array(Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0; rng = np.random.RandomState(5); lawn = a.copy(); base = np.median(a[100:150, 150:200].reshape(-1, 3), 0); lawn[near] = base
q = a[92:200, 150:214]; tuft = np.abs(q - base).sum(2); lit = [(x, y) for y in range(92, 190) for x in range(148, 205) if not near[y:y + 9, x:x + 11].any() and 10 < (np.abs(a[y:y + 9, x:x + 11] - base).sum(2) > 24).sum() < 46 and np.abs(a[y:y + 9, x:x + 11] - base).sum(2).max() < 170 and (np.abs(a[(y, y, y + 8, y + 8), (x, x + 10, x, x + 10)] - base).sum(1) < 24).all()]
for _ in range(620): # grass, a tuft at a time, from where the sun is
    x, y = rng.randint(0, 206), rng.randint(90, 376); sx, sy = lit[rng.randint(len(lit))]; w = near[y:y + 9, x:x + 11]; lawn[y:y + 9, x:x + 11][w] = a[sy:sy + 9, sx:sx + 11][w[:, :]]
lawn[leaf & solid] = a[leaf & solid] * 1.3; keep('lc_shade', lawn)
sh = np.zeros((384, 216, 4), 'uint8'); sh[solid] = (30, 48, 54, 222); Image.fromarray(sh, 'RGBA').save(G + 'lc_shadow.png', optimize=True)
# Mrs. Bennet in her own purple
a = edge(load('nf_day')); s = a[140:220, 10:66].copy(); r, g, b = s[..., 0], s[..., 1], s[..., 2]; m = (r > g + 9) & (g > b + 4) & (r < 190) & (np.arange(80)[:, None] > 24) & (np.abs(np.arange(56)[None] - 24) < 17); hand = (r > 175) & (g > 120); l = s.mean(2)
s[m & ~hand] = np.stack([l * 1.12 + 6, l * .72, l * 1.25 + 10], 2)[m & ~hand]; a[140:220, 10:66] = s; keep('nf_day', a)
# the lane in October
a = np.array(Image.open(A + '../lane_green.png').convert('RGB')).astype(float) if os.path.exists(A + '../lane_green.png') else np.array(Image.open(G + 'lane.png').convert('RGB')).astype(float)
if not os.path.exists(A + '../lane_green.png'): Image.open(G + 'lane.png').save(A + '../lane_green.png')
a = autumn(4, a, .95, (), [(0, 0, 216, 118), (0, 250, 40, 330), (150, 180, 216, 300)]); y = np.linspace(1, 0, 384)[:, None, None]; a = a * (np.array([1.07, 1.01, .95]) + y * np.array([.08, .03, -.05])); keep('lane', a)
# for the walk home: the evening, and what grows in it
a = load('wi_sky'); keep('wi_sky', a)
for i in range(4): Image.open(A + f'au_trees_{i}.png').convert('RGBA').save(G + f'au_tree{i}.png', optimize=True)
# Mr. Bingley and his gun, Mr. Darcy, and the dog
for i in range(4): Image.open(A + f'sg_man_{i}.png').convert('RGBA').save(G + f'sg_man{i}.png', optimize=True); Image.open(A + f'sg_dog_{i}.png').convert('RGBA').save(G + f'sg_dog{i}.png', optimize=True)
# her arm: long in the water, and so a little green
d = np.array(Image.open(A + 'au_arm2.png').convert('RGBA')).astype(float); r, g, b = d[..., 0], d[..., 1], d[..., 2]; l = d[..., :3].mean(2); yy = np.arange(256)[:, None] * np.ones((1, 64)); skin = (yy > 128) & (l > 40)
d[skin, :3] = np.stack([l * .87 + 4, l * .95 + 4, l * .9 + 4], 2)[skin]; silk = (yy <= 128) & (r > b + 14); d[silk, :3] = np.stack([l * 1.12 + 8, l * .74 + 4, l * .88 + 12], 2)[silk]; d[..., 3] = np.where(d[..., 3] > 128, 255, 0)
Image.fromarray(np.clip(d, 0, 255).astype('uint8'), 'RGBA').save(G + 'rm_arm.png', optimize=True)
# the lady lifts her other hand: three layers over pem_lady, each lying exactly where it was painted. Her arm raised; her fingers, behind the glazing bars; and what comes round the frame
def patch(new, old, box, t, grow):
    d = np.abs(new - old).sum(2) > t; m = np.zeros((384, 216), bool); x0, y0, x1, y1 = box; m[y0:y1, x0:x1] = d[y0:y1, x0:x1]
    p = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5))) > 0  # specks are not hand
    m = np.array(Image.fromarray(((m & p) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(grow))) > 0; o = np.zeros((384, 216, 4), 'uint8'); o[m, :3] = new[m]; o[m, 3] = 255; return o
rgb = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
lady, hand, fing = rgb(G + 'pem_lady.png'), rgb('assets/raw/art/tw_hand_0.png'), rgb('assets/raw/art/tw_fingers_0.png')
h = patch(hand, lady, (88, 130, 166, 260), 40, 5); f = patch(fing, hand, (78, 74, 196, 238), 34, 3); out = f.copy(); out[:, :165] = 0; f[:, 164:] = 0; f[:, 107:112] = 0; f[118:124] = 0
sh = np.zeros_like(out); sh[3:, 165:] = 0; m = np.roll(out[..., 3] > 0, (3, 2), (0, 1)); m[:, :165] = False; sh[m] = (6, 8, 10, 120); s = Image.fromarray(sh, 'RGBA'); s.alpha_composite(Image.fromarray(out, 'RGBA'))   # these are in the room, and throw a shadow
for n, i in (('ld_hand', Image.fromarray(h, 'RGBA')), ('ld_fingers', Image.fromarray(f, 'RGBA')), ('ld_out', s)): i.save(G + n + '.png', optimize=True)
# the same lady, as she is seen in Chapter XIV: a great way off in the standing sea, behind the houses. Three shapes, from the three paintings: at rest, her hand up, her fingers out
def box_(v):
    for ax in (0, 1):
        for _ in range(3): v = sum(np.roll(v, k, ax) for k in range(-4, 5)) / 9
    return v
def far_off(a, extra=None):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; yy, xx = np.mgrid[0:384, 0:216]; F = lambda m, f: np.array(Image.fromarray((m * 255).astype('uint8')).filter(f)) > 0
    glass = (xx > 53) & (xx < 164) & (yy > 100) & (yy < 326); her = glass & ((r > g * .82) & (r > 60) | (r > 118) & (g > 160)); bars = (xx >= 105) & (xx <= 113) | (yy >= 116) & (yy <= 125) | (yy >= 184) & (yy <= 198) | (yy >= 256) & (yy <= 266); her &= ~bars
    c = her.copy()
    for w, ax in ((14, 1), (18, 0)): # across the glazing bars, where there is something of her on either side
        p = np.zeros_like(c); q = np.zeros_like(c)
        for k in range(1, w): p |= np.roll(c, k, ax); q |= np.roll(c, -k, ax)
        c |= bars & glass & p & q
    c = F(F(c, ImageFilter.MaxFilter(5)), ImageFilter.MinFilter(5)); seen = np.zeros_like(c); todo = [(120, 215)]
    while todo: # her, and not the lights in the water
        x, y = todo.pop()
        if 0 <= x < 216 and 0 <= y < 384 and c[y, x] and not seen[y, x]: seen[y, x] = True; todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    if extra is not None: seen |= extra
    solid = seen.copy(); out = np.zeros_like(seen); todo = [(0, 0)]
    while todo: # and her cup, and whatever else has nothing but her all round it
        x, y = todo.pop()
        if 0 <= x < 216 and 0 <= y < 384 and not solid[y, x] and not out[y, x]: out[y, x] = True; todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    hole = ~out & ~solid; big = F(F(hole, ImageFilter.MinFilter(3)), ImageFilter.MaxFilter(5)) & hole; big[:, 113:] = False; seen = solid | (hole & ~big) | (big & (np.arange(384)[:, None] > 205) & (np.arange(384)[:, None] < 236))
    if extra is not None or a is hand: seen[130:184, 127:166] = (her | (extra if extra is not None else her))[130:184, 127:166]; seen[130:184, 127:166] |= F(her, ImageFilter.MaxFilter(3))[130:184, 127:166]   # between her fingers there is only water
    blur = box_
    l = a.mean(2).astype(float); w = (seen & ~bars & (l > 34)).astype(float); m = blur(l * w) / np.maximum(blur(w), 1e-3); l = np.where(w > 0, l * .55 + m * .45, np.where(bars | hole, m, l * .55 + m * .45))   # what the bars hid is made up from what is next to it
    o = np.zeros((384, 216, 4)); t = np.clip(l / 215, 0, 1)[..., None]; o[..., :3] = np.array([8, 40, 50]) * (1 - t) + np.array([58, 128, 126]) * t; o[..., 3] = seen * 255 * np.clip((330 - yy) / 90, 0, 1); return Image.fromarray(o.clip(0, 255).astype('uint8'), 'RGBA')
long_ = np.abs(fing - hand).sum(2) > 40; long_[238:] = False; long_[:74] = False; long_[:, :78] = False; long_ = np.array(Image.fromarray((long_ * 255).astype('uint8')).filter(ImageFilter.MedianFilter(3))) > 0
for n, a, e in (('sl_lady', lady, None), ('sl_hand', hand, None), ('sl_long', fing, long_)): far_off(a, e).save(G + n + '.png', optimize=True)
