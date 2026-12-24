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
out = Image.new('RGB', (216, 384))
for i, q in enumerate([t, f, m, m.transpose(Image.FLIP_TOP_BOTTOM)]): out.paste(q, (0, i * 96))
out.save(O + 'sd_lawn.png')
# the hands: only their outline is wanted, for a shadow, and they come down from above
for n, k in enumerate([12, 0, 3]):
    h = Image.open(A + f'nd_fingers_{k}.png').convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM); a = np.asarray(h)[:, :, 3]
    s = np.zeros((48, 64, 4), 'uint8'); s[:, :, 0] = 10; s[:, :, 1] = 16; s[:, :, 2] = 32; s[:, :, 3] = np.where(a > 40, 255, 0); Image.fromarray(s).save(O + f'sd_hand{n}.png')
print('sd_lawn, sd_hand0-2')
