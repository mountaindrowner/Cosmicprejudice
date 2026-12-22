#!/usr/bin/env python3
"""The Lower Meadows: turn the raw PixelLab art into the pieces the runner uses (assets/raw/art/rn_*.png -> assets/raw/art/run_*.png)."""
import os, random
from PIL import Image
A = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/raw/art')
load = lambda n: Image.open(os.path.join(A, n + '.png')).convert('RGBA')
def save(im, n): im.save(os.path.join(A, 'run_' + n + '.png')); print(n, im.size)
def solid(im):  # hard pixel edges, no half-transparent fringe
    p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]; p[x, y] = (r, g, b, 255 if a > 110 else 0)
    return im
def biggest(im):  # only the main object: loose raindrops and specks go
    p = im.load(); seen = set(); best = []
    for y in range(im.height):
        for x in range(im.width):
            if p[x, y][3] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); comp = []
                while st:
                    a, b = st.pop(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (a + dx, b + dy)
                            if 0 <= q[0] < im.width and 0 <= q[1] < im.height and q not in seen and p[q][3]: seen.add(q); st.append(q)
                if len(comp) > len(best): best = comp
    keep = set(best)
    for y in range(im.height):
        for x in range(im.width):
            if (x, y) not in keep: p[x, y] = (0, 0, 0, 0)
    return im
def trim(im): return im.crop(im.getbbox())
def sprite(src, dst, flip=False):
    im = trim(biggest(solid(load(src)))); save(im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im, dst)
random.seed(4)

# Elizabeth: one sheet, 80x112 to a cell. Six frames of running, then leap, curtsey, stumble.
box = (24, 2, 104, 114); cells = []
fr = lambda n, i: solid(Image.open(os.path.join(A, 'runner', f'{n}_{i}.png')).convert('RGBA')).crop(box)
for i in (1, 2, 3, 5, 6, 7): cells.append(fr('sprintB', i))
for n, k in (('leap', 8), ('curtsey', 8), ('stumble', 6)): cells += [fr(n, i) for i in range(k)]
for c in cells:                          # she is wearing stockings
    p = c.load()
    for y in range(76, 112):
        for x in range(80):
            r, g, b, a = p[x, y]
            if a and r - g > 34 and r > 120 and r - b > 60: l = (r + g + b) / 420; p[x, y] = (int(min(255, 196 * l)), int(min(255, 188 * l)), int(min(255, 172 * l)), 255)
S = Image.new('RGBA', (80 * len(cells), 112))
for i, c in enumerate(cells): S.paste(c, (i * 80, 0))
save(S, 'eliz'); print('cells', len(cells))

# the track: the top and bottom are dithered into each other so that it repeats
g = load('rn_ground'); B = 48; out = g.crop((0, 0, 256, 256 - B)); o, p = out.load(), g.load()
for y in range(B):
    for x in range(256):
        if random.random() > (y + .5) / B: o[x, y] = p[x, 256 - B + y]
save(out, 'ground')
save(load('rn_sky'), 'sky')
# the house alone, the foot of it scattered into the mist
h = load('rn_house'); p = h.load(); bb = h.getbbox()
for y in range(h.height):
    for x in range(h.width):
        e = min((x - 57) / 5, (125 - x) / 5, (66 - y) / 6, 1)
        if p[x, y][3] < 110 or random.random() > e: p[x, y] = (0, 0, 0, 0)
save(trim(biggest(h.crop((57, 0, 125, 66)))), 'house')

for s, d in (('rn_stile_2', 'rail'), ('rn_stile_6', 'rail2'), ('rn_log_4', 'log'), ('rn_log_6', 'log2'), ('rn_arch_2', 'arch'), ('rn_sheep_2', 'sheep0'),
             ('rn_sheep_4', 'sheep1'), ('rn_sheep_7', 'sheep2'), ('rn_sheepdry_10', 'sheepdry'), ('rn_sheepup_4', 'sheepup'), ('rn_bush_2', 'bush0'),
             ('rn_bush_11', 'bush1'), ('rn_reeds_2', 'reeds0'), ('rn_reeds_7', 'reeds1'), ('rn_reedarm_3', 'reedarm'), ('rn_tree', 'willow'), ('rn_elm', 'elm'),
             ('rn_gent_4', 'gent'), ('rn_hand_15', 'hand'), ('rn_scare_0', 'scare'), ('rn_scaref_5', 'scaref'), ('rn_shadow', 'shadow')): sprite(s, d)
# the bough reaches right across; its cut end is off the side of the path
b = trim(biggest(solid(load('rn_bough'))))
# its upper branches run off the top of the picture: leaves are laid over them, taken from its own left side
import random as _r; _r.seed(5)
leaf = biggest(b.crop((26, 10, 74, 58))); q = leaf.load()
for y in range(leaf.height):          # a ragged clump, not a square of leaves
    for x in range(leaf.width):
        d = ((x - 23.5) / 23) ** 2 + ((y - 23) / 23) ** 2
        if d > .62 + .3 * _r.random() - (.12 if (x // 3 + y // 4) % 2 else 0): q[x, y] = (0, 0, 0, 0)
leaf = biggest(leaf); C = Image.new('RGBA', (b.width, b.height + 34)); C.paste(b, (0, 34))
for row, (y, n) in enumerate(((2, 7), (14, 9), (24, 9))):
    for i in range(n):
        x = int(44 + (b.width - 74) * i / (n - 1) + _r.randint(-7, 7)); l = leaf if _r.random() < .5 else leaf.transpose(Image.FLIP_LEFT_RIGHT)
        yy = y + _r.randint(-2, 5) + int(12 * abs(i / (n - 1) - .5) * (2 - row))
        C.alpha_composite(l, (max(0, min(b.width - l.width, x - l.width // 2)), max(0, yy)))
save(trim(C), 'bough')
# his hat off. There is nothing under it.
hat = solid(load('rn_hat_7')); p = hat.load()
for y in range(12, 30):
    for x in range(26, 40):
        r, gg, bb_, a = p[x, y]
        if a and (r > bb_ + 14 or x < 30 and y < 26 or x < 33 and y < 19): p[x, y] = (0, 0, 0, 0)
save(trim(biggest(hat)), 'hat')
# one gatepost and its gate, without the hedge (which ran off the picture); mirrored for the other side
gt = solid(load('rn_gate')).crop((108, 0, 186, 96)); gt = trim(biggest(gt)); save(gt, 'gateR'); save(gt.transpose(Image.FLIP_LEFT_RIGHT), 'gateL')
# the eye under the water: an oval, soft at the rim
e = load('rn_eye_5').crop((18, 17, 78, 45)); p = e.load()
for y in range(e.height):
    for x in range(e.width):
        k = ((x - 29.5) / 30) ** 2 + ((y - 13.5) / 14) ** 2; r, gg, bb_, a = p[x, y]
        p[x, y] = (r, gg, bb_, int(255 * max(0, min(1, (1 - k) * 1.8))))
save(e, 'eye')
