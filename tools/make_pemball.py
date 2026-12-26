#!/usr/bin/env python3
"""Pemberley's ball-room, out of the assembly room it was borrowed from: whole boards where Mr. Harrington went through, and night in the windows.
   ballroom_top.png -> pem_ball.png"""
import numpy as np
from PIL import Image, ImageFilter
P = 'game/assets/img/'; a = np.array(Image.open(P + 'ballroom_top.png').convert('RGB')).astype(float); H, W, _ = a.shape
# the boards run down and to the right: whole ones are brought up from further along the same boards
x0, y0, x1, y1 = 98, 226, 134, 264; q = a.copy(); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
for y in range(y0, y1):
    for x in range(x0, x1):
        r = max(abs(x - cx) / ((x1 - x0) / 2), abs(y - cy) / ((y1 - y0) / 2)); k = np.clip((1 - r) * 5, 0, 1)
        a[y, x] = q[y, x] * (1 - k) + q[y - 2, x + 36] * k
# the panes: whatever is pale and cool inside the three windows
for wx0, wx1, wy0, wy1 in ((17, 39, 70, 132), (55, 84, 68, 132), (96, 121, 72, 128)):
    s = a[wy0:wy1, wx0:wx1]; l = s.mean(2); pane = (l > 128) & (s[..., 0] - s[..., 2] < 62); v = np.linspace(0, 1, wy1 - wy0)[:, None]
    night = np.stack([18 + 16 * v + (l - 170) * .06, 28 + 26 * v + (l - 170) * .08, 52 + 26 * v + (l - 170) * .1], 2); s[pane] = night[pane]
# no daylight upon the floor: the two pale patches take the colour of the boards about them
for px0, py0, px1, py1 in ((54, 144, 84, 212), (94, 142, 120, 212)):
    s = a[py0:py1, px0:px1]; warm = s[..., 0] - s[..., 2]; k = np.clip((46 - warm) / 18, 0, 1)[..., None]; l = s.mean(2, keepdims=True); s[:] = s * (1 - k) + np.minimum(l, 122) * np.array([1.2, .99, .74]) * k
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(P + 'pem_ball.png'); print('pem_ball')

# the arm that comes in at the window is hers: the shape of the sleeve we have, in the rose silk of her gown (pem_lady) with its white lace, and wet
b = np.array(Image.open(P + 'mn_arm.png').convert('RGBA')).astype(float); h, w, _ = b.shape; l = b[..., :3].mean(2); yy = np.arange(h)[:, None] * np.ones((1, w)); skin = (l > 120) & (yy > 66)
def ramp(v, stops):
    out = np.zeros(v.shape + (3,)); ks = [k for k, _ in stops]
    for c in range(3): out[..., c] = np.interp(v, ks, [q[c] for _, q in stops])
    return out
silk = ramp(l, [(0, (30, 16, 26)), (28, (74, 40, 58)), (48, (124, 74, 96)), (66, (164, 108, 126)), (90, (202, 152, 160))])
lace = ramp(l, [(0, (112, 132, 134)), (40, (206, 216, 210)), (110, (150, 168, 168)), (190, (238, 240, 230))]); fl = ramp(l, [(100, (110, 142, 142)), (150, (166, 190, 184)), (190, (206, 220, 210)), (230, (232, 238, 226))])
xx = np.arange(w)[None, :] * np.ones((h, 1)); cuff = ((yy > 55) & (np.abs(xx - 17) < 6.5) & (yy < 71)) | (yy > 67) & ~skin; out = np.where(cuff[..., None], lace, silk); hand = (yy > 70) & (np.abs(xx - 18) < 15) & (l > 60); out = np.where(hand[..., None], fl, out)
edge = np.zeros((h, w), bool); a_ = b[..., 3] > 128; pad = np.pad(a_, 1)
edge = a_ & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:]); edge[0] = False; out[edge & (l < 60)] = (26, 18, 28)
Image.fromarray(np.dstack([np.clip(out, 0, 255), np.where(a_, 255, 0)]).astype('uint8'), 'RGBA').save(P + 'rm_arm.png'); print('rm_arm')
