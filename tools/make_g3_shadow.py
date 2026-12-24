"""Pictures for The Wrong Side of the Sun (Chapter XX), made from what we have: a sunny lawn seen from above, and what the chimneys turn into.
   python3 tools/make_g3_shadow.py"""
import os
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/assets/raw/art/'; O = R + '/game/assets/img/'
# the lawn: the grass of the night lawn, levelled (it was a hill), in daylight, and made to join top to bottom
src = Image.open(A + 'sx_lawn_b.png').convert('RGB').crop((0, 160, 216, 256)); g = np.asarray(src).astype(float)
low = np.asarray(src.filter(ImageFilter.GaussianBlur(7))).astype(float); g = g - low * .85 + low.mean(axis=(0, 1)) * .85   # the fine blades kept, the slope of the hill taken out
g = g * np.array([1.5, 1.55, 1.0]) + np.array([40, 52, 14]); g = np.clip(g, 0, 255).astype('uint8')
t = Image.fromarray(g); t = ImageEnhance.Contrast(t).enhance(.85); f = t.transpose(Image.FLIP_TOP_BOTTOM); m = t.transpose(Image.FLIP_LEFT_RIGHT)
# The strips are not laid edge to edge as reflections of one another (the eye finds the fold at once, and it goes by every four seconds):
# each runs a little way into the next along a line that wanders, as one mown stripe does into another.
rs = np.random.RandomState(20)
def wander(n, soft):  # a slow random line, n long, between -1 and 1, that ends where it began
    w = rs.rand(n * 3); k = np.exp(-np.linspace(-2, 2, soft * 4 + 1) ** 2); w = np.convolve(w, k / k.sum(), 'same')[n:2 * n]; w = w - w.mean(); w = w / (abs(w).max() + 1e-6)
    return w + (w[0] - w[-1]) * (np.linspace(0, 1, n) - .5)
def roll(im, by):     # the same strip begun somewhere else along its length, the join hidden in the same way
    a = np.asarray(im); b = np.roll(a, by, axis=1); c = b.copy(); line = by + 7 * wander(a.shape[0], 5)
    for y in range(a.shape[0]):
        for x in range(by - 12, by + 12):
            u = (x - line[y]) / 6 + rs.rand() * .5 - .25
            if abs(u) < 1: c[y, x] = b[y, x] if u > 0 else b[y, min(215, 2 * by - x - 1)] if rs.rand() < .5 else b[y, x - 1]
    return Image.fromarray(c)
strips = [np.asarray(q) for q in [t, m, f, m.transpose(Image.FLIP_TOP_BOTTOM), roll(f, 97)]]; V = [19, 19, 19, 19, 20]; Hh = sum(q.shape[0] for q in strips) - sum(V)
big = np.zeros((Hh, 216, 3), 'uint8'); y = 0
for i, q in enumerate(strips):   # each strip laid down, its top let into the foot of the one before (and the first into the last, so the lawn goes round)
    line = wander(216, 9) * V[i - 1] * .3 + V[i - 1] / 2
    for r in range(96):
        yy = (y + r) % Hh
        for x in range(216):
            if i == 0 and r < V[-1]: continue          # the top of the first is put in at the end, over the foot of the last
            if r < V[i - 1] and i > 0 and r + rs.rand() * 3 - 1.5 < line[x]: continue
            big[yy, x] = q[r, x]
    y += 96 - V[i]
q = strips[0]; line = wander(216, 9) * V[-1] * .3 + V[-1] / 2
for r in range(V[-1]):
    for x in range(216):
        if r + rs.rand() * 3 - 1.5 >= line[x]: big[r, x] = q[r, x]
        else: big[r, x] = strips[-1][96 - V[-1] + r, x]
assert Hh == 384; out = Image.fromarray(big)
out.save(O + 'sd_lawn.png')
# the hands: only their outline is wanted, for a shadow, and they come down from above
for n, k in enumerate([12, 0, 3]):
    h = Image.open(A + f'nd_fingers_{k}.png').convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM); a = np.asarray(h)[:, :, 3]
    s = np.zeros((48, 64, 4), 'uint8'); s[:, :, 0] = 10; s[:, :, 1] = 16; s[:, :, 2] = 32; s[:, :, 3] = np.where(a > 40, 255, 0); Image.fromarray(s).save(O + f'sd_hand{n}.png')
print('sd_lawn, sd_hand0-2')
