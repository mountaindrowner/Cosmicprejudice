#!/usr/bin/env python3
"""The window of the yellow parlour at sunset and at night: only the glass is painted, pane by pane, so the bars and the curtain stay in front of it.
   qu_room.png -> qu_dusk.png, qu_dark.png (both laid at 160, 34)"""
import numpy as np
from PIL import Image
P = 'game/assets/img/'; X, Y = 160, 34; a = np.array(Image.open(P + 'qu_room.png').convert('RGB').crop((X, Y, 216, 152))).astype(float); H, W, _ = a.shape
edge = lambda y: next(e for t, e in ((20, 45), (43, 46), (57, 47), (65, 48), (75, 49), (82, 50), (90, 51), (95, 52), (999, 53)) if y < t)
m = np.zeros((H, W), bool)
for cols, rows in ((((16, 27), (29, 42), (44, 99)), ((8, 31), (34, 57))), (((14, 25), (27, 41), (43, 99)), ((61, 85), (87, 111)))):
    for y0, y1 in rows:
        for y in range(y0, y1):
            for x0, x1 in cols: m[y, x0:min(x1, edge(y))] = True
l = a.mean(2); HOR = 71; sea = np.zeros_like(m); sea[HOR:] = True
green = (a[..., 1] - a[..., 2] > 24) & (np.arange(H)[:, None] > 84); sand = (a[..., 0] - a[..., 2] > 22) & (np.arange(H)[:, None] > 88) & ~green
rng = np.random.RandomState(4)
def mix(p, q, k): return np.array(p, float) * (1 - k) + np.array(q, float) * k
def paint(sky, sea0, sea1, shore, bush, lamp, name, stars=0, path=None):
    o = np.zeros((H, W, 4))
    for y in range(H):
        for x in range(W):
            if not m[y, x]: continue
            if y < HOR:
                k = (y - 8) / (HOR - 8) * (len(sky) - 1); d = 0.22 if (x + y) % 2 else -.22; k = np.clip(round(k + d), 0, len(sky) - 1); c = np.array(sky[int(k)], float)
                if (x - lamp[0]) ** 2 + (y - lamp[1]) ** 2 <= lamp[2] ** 2: c = np.array(lamp[3], float)
                elif stars and rng.rand() < stars: c = np.array((214, 222, 240), float)
            elif green[y, x]: c = np.array(bush, float) * (.75 + (l[y, x] - 150) / 160)
            elif sand[y, x]: c = np.array(shore, float) * (.8 + (l[y, x] - 200) / 200)
            else:
                c = mix(sea0, sea1, np.clip((l[y, x] - 205) / 45, 0, 1)); w = 1.5 + (y - HOR) * .16
                if path and abs(x - lamp[0]) < w and (y * 7 + x * 3) % 5 < 3: c = np.array(path, float)
            o[y, x, :3] = c; o[y, x, 3] = 255
    Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA').save(P + name + '.png'); print(name)
paint([(120, 116, 158), (168, 128, 150), (214, 142, 128), (240, 164, 104), (250, 190, 104), (255, 214, 128)], (122, 98, 118), (244, 178, 122), (196, 148, 108), (84, 78, 62), (35, 69, 4, (255, 240, 196)), 'qu_dusk', path=(255, 224, 150))
paint([(10, 15, 38), (12, 19, 46), (15, 25, 54), (20, 33, 64), (27, 43, 74)], (12, 24, 44), (46, 70, 94), (40, 48, 60), (12, 20, 24), (22, 24, 4, (236, 238, 222)), 'qu_dark', stars=.014, path=(150, 172, 184))
