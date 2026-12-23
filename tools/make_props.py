"""The kitchen, card-table and night-house things, cut close and put into game/assets/img.  python3 tools/make_props.py"""
import os, numpy as np
from PIL import Image
A, G = 'assets/raw/art/', 'game/assets/img/'
def cut(src, dst, h=None, w=None, rot=0):
    im = Image.open(A + src + '.png').convert('RGBA'); a = np.asarray(im).copy(); a[..., 3] = np.where(a[..., 3] > 127, 255, 0); im = Image.fromarray(a, 'RGBA'); b = im.getbbox()
    edge = [n for n, v in zip('left top right bottom'.split(), (b[0] == 0, b[1] == 0, b[2] == im.width, b[3] == im.height)) if v]
    im = im.crop(b).rotate(rot, expand=True)
    if h or w:
        k = h / im.height if h else w / im.width; W, H = round(im.width * k), round(im.height * k)
        s = np.asarray(im.resize((W * 4, H * 4), Image.NEAREST)).astype(float); s = s.reshape(H, 4, W, 4, 4); on = (s[..., 3:] > 127); n = on.sum((1, 3)); c = (s[..., :3] * on).sum((1, 3)) / np.maximum(n, 1)
        im = Image.fromarray(np.dstack([c, np.where(n[..., 0] >= 8, 255, 0)]).astype('uint8'), 'RGBA')
    im.save(G + dst + '.png', optimize=True); print(dst, im.size, 'TOUCHES ' + ' '.join(edge) if edge else '')
cut('sp_ladle', 'so_ladle', h=112)
for k, v in {'white': 'sp_white_0', 'pea': 'sp_pea_3', 'turtle': 'sp_turtle_2'}.items(): Image.open(A + v + '.png').convert('RGBA').save(G + 'so_' + k + '.png', optimize=True)
cut('sp_fillet', 'so_fish1'); cut('sp_trout', 'so_fish2'); cut('sp_spine_2', 'so_spine1'); cut('sp_spine_0', 'so_spine2'); cut('sp_dish_1', 'so_dish'); cut('sp_cloche_1', 'so_cloche')
for i, n in enumerate((4, 10, 5, 12, 15, 9, 13, 7)): cut(f'sp_bone_{n}', f'so_bone{i}')
for i, n in enumerate((0, 3, 5, 9, 12, 17, 2)): cut(f'sp_raw_{n}', f'so_raw{i}')
for k, v in {'salt': 'sp_salt_4', 'lemon': 'sp_lemon_3', 'parsley': 'sp_parsley_8', 'onion': 'sp_onion_4', 'carrot': 'sp_carrot_0', 'pepper': 'sp_tooth_22'}.items(): cut(v, 'so_' + k, w=30)
# the eye, by itself: what is round it is soup already
e = np.asarray(Image.open(A + 'sp_eye_4.png').convert('RGBA')).copy(); yy, xx = np.mgrid[:e.shape[0], :e.shape[1]]; e[..., 3] = np.where(np.hypot(xx - 15.5, yy - 15.5) < 6.6, 255, 0); im = Image.fromarray(e, 'RGBA'); im.crop(im.getbbox()).save(G + 'so_eye.png'); print('eye', im.getbbox())
cut('lu_spoon', 'lu_spoon'); cut('lu_ribbon_1', 'lu_ribbon'); cut('lu_counter_13', 'lu_counter'); Image.open(A + 'lu_back_2.png').convert('RGBA').save(G + 'lu_back.png', optimize=True)
for k, v in {'m0': 'm0_0', 'm1': 'm1_3', 'm2': 'm2_0', 'm3': 'm3_1', 'm4': 'm4_3', 'f0': 'f0_0', 'f1': 'f1_7', 'f2': 'f2_8', 'f3': 'f3_5', 'f4': 'f4_2', 'f5': 'f5_3', 'f6': 'f6_3'}.items(): Image.open(A + f'mm_{v}.png').convert('RGB').save(G + f'mm_{k}.png', optimize=True)
for k in ('library', 'hall', 'drawing', 'dining'): Image.open(A + f'hs_{k}.png').convert('RGB').save(G + f'hs_{k}.png', optimize=True)
cut('hs_leaf_0', 'hs_leaf', h=16)
# the accident at the assembly
cut('tb_fall_2', 'tb_fall', w=46); cut('tb_roll_3', 'tb_roll', w=44)
h = np.asarray(Image.open(A + 'tb_hand_8.png').convert('RGBA')).copy().astype(int); wood = (h[..., 0] - h[..., 2] > 26); h[wood] = 0; h[27:] = 0; h[:, :8] = 0; h[:, 24:] = 0; im = Image.fromarray(h.astype('uint8'), 'RGBA'); im = im.crop(im.getbbox()); im.save(G + 'tb_hand.png'); print('hand', im.size)
# Mr. Smith at the door: the face of a gentleman, six times over, none of them in focus. The features are dragged sideways through one another
sm = np.asarray(Image.open('game/assets/img/t_squire.png').convert('RGBA')).astype(float)
def smear(seed):
    r = np.random.default_rng(seed); o = sm.copy(); H, W = o.shape[:2]; cx, cy, rx, ry = W * .475, H * .36, W * .235, H * .315; tone = np.array([196, 158, 134.]); sh = 0
    for y in range(H):
        sh = int(np.clip(sh + r.integers(-3, 4), -6, 6))
        for x in range(W):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d > 1.0 or sm[y, x, 3] < 128: continue
            xs = np.arange(x - 5, x + 6) + sh; xs = xs[(np.abs(xs - cx) < rx * .92)]; q = sm[max(0, y - 1):y + 2][:, np.clip(xs, 0, W - 1)].reshape(-1, 4); q = q[q[:, 3] > 127][:, :3]; m = q.mean(0) if len(q) else tone
            k = min(1, (1 - d) * 3.2); c = (m * .8 + tone * (1.06 - .22 * d) * .2) * (.94 if (y + seed) % 3 == 0 else 1) * r.uniform(.97, 1.03); o[y, x, :3] = sm[y, x, :3] * (1 - k) + c * k
    return np.clip(o, 0, 255).astype('uint8')
Image.fromarray(np.hstack([smear(s) for s in range(6)]), 'RGBA').save(G + 'mc_smith.png'); print('smith', sm.shape)
# the repeating rooms
im = Image.open(A + 'pr_stoop_2.png').convert('RGBA'); im.crop(im.getbbox()).save(G + 'pr_stoop.png'); print('stoop', im.getbbox())
im = Image.open(A + 'pr_face_7.png').convert('RGBA'); im = im.crop(im.getbbox()); im.resize((26, round(26 * im.height / im.width)), Image.LANCZOS).save(G + 'pr_face.png')
im = Image.open(A + 'pr_hand_3.png').convert('RGBA'); im.crop(im.getbbox()).save(G + 'pr_hand.png'); print('hand', im.getbbox())
im = Image.open(A + 'pr_door.png').convert('RGB'); im.save(G + 'pr_door.png'); print('door', im.size)
# chapters VI to X: the gratings, the ball, the night before, the corner, the lane
cut('nd_grate_6', 'nd_grate'); cut('nd_compass_1', 'nd_compass'); cut('nd_fingers_10', 'nd_hand'); cut('nd_fingers_8', 'nd_hand2')
cut('gr_cup_0', 'gr_cup'); cut('gr_spoon_6', 'gr_sugar'); cut('gr_glass_3', 'gr_glass'); cut('gr_bell_0', 'gr_bell'); cut('lm_lamp_0', 'lm_lamp')
cut('st_quill_0', 'st_quill'); cut('rl_hole_6', 'rl_gap'); cut('gr_arm_1', 'gr_arm')
# one lever of the pair, for the lock on Charlotte's door
im = Image.open(A + 'st_handle_0.png').convert('RGBA'); im.crop((0, 0, im.width, 13)).save(A + 'st_handle_one.png'); cut('st_handle_one', 'st_handle')
# the slipper is only chalk: the board shows through where the leather would be
cut('rl_shoe_9', 'rl_shoe'); a = np.asarray(Image.open(G + 'rl_shoe.png')).copy(); d = a[..., :3].max(-1) < 90; a[d & (a[..., 3] > 0)] = (236, 226, 202, 120); Image.fromarray(a, 'RGBA').save(G + 'rl_shoe.png', optimize=True)
# the reel: he has her by the hand
cut('rl_hands_2', 'rl_hands')
def fade_ends(name, n):  # sleeves that go off into the dark by degrees, and are not cut through
    p = G + name + '.png'; a = np.asarray(Image.open(p).convert('RGBA')).copy(); h, w = a.shape[:2]; x = np.arange(w); k = np.clip(np.minimum(x, w - 1 - x) / n, 0, 1); k = np.floor(k * 6) / 6
    a[..., 3] = (a[..., 3] * k[None] ** 1.3).astype('uint8'); Image.fromarray(a, 'RGBA').save(p, optimize=True)
fade_ends('rl_hands', 26)
