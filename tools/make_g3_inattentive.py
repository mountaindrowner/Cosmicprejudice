"""Pictures for Wholly Inattentive (Chapter XXI), made from what we have: the Lower Meadows' track on a dry afternoon, and a stand-in for the little wooden bridge.
   python3 tools/make_g3_inattentive.py"""
import os
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/assets/raw/art/'; O = R + '/game/assets/img/'
rng = np.random.default_rng(21)
def grade(a, mul, add): return np.clip(a.astype(float) * np.array(mul) + np.array(add), 0, 255).astype('uint8')
# ---- the ground: fields either side, the track between them. 512 wide, 208 long, and it joins end to end
src = Image.open(A + 'sx_lawn_b.png').convert('RGB').crop((0, 160, 216, 256)); g = np.asarray(src).astype(float)
low = np.asarray(src.filter(ImageFilter.GaussianBlur(7))).astype(float); g = np.clip(g - low * .85 + low.mean(axis=(0, 1)) * .85, 0, 255).astype('uint8')
t = Image.fromarray(g).resize((216, 104), Image.NEAREST); col = Image.new('RGB', (216, 208)); col.paste(t, (0, 0)); col.paste(t.transpose(Image.FLIP_TOP_BOTTOM), (0, 104))
field = Image.new('RGB', (512, 208))
for i, x in enumerate(range(-60, 512, 216)): field.paste(col if i % 2 == 0 else col.transpose(Image.FLIP_LEFT_RIGHT), (x, 0))
tr = np.asarray(Image.open(O + 'run_ground.png').convert('RGB')); f = np.asarray(field).copy(); x0 = 128
f = grade(f, [1.0, 1.0, 1.0], [0, 0, 0]); fm = f.reshape(-1, 3).mean(0); vm = np.concatenate([tr[:, :40].reshape(-1, 3), tr[:, 216:].reshape(-1, 3)]).mean(0); f = grade(f, vm / fm, [0, 0, 0])  # the fields as green as the verge
for q in range(256):  # the verge goes ragged into the field
    keep = min(1, min(q, 255 - q) / 30); m = rng.random(208) < keep; f[m, x0 + q] = tr[m, q]
out = f.astype(float); lum = out.mean(2, keepdims=True); brown = (out[:, :, 0] > out[:, :, 1] * 1.04)[:, :, None]  # the mud has dried
out = np.where(brown, out * np.array([1.55, 1.42, 1.22]) + np.array([34, 26, 12]), out * np.array([1.38, 1.3, .92]) + np.array([30, 28, 6]))
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(O + 'in_ground.png')
G = np.clip(out, 0, 255).astype('uint8')
# ---- the bridge (a stand-in): water from the lawn at night, planks from the rails of the meadow fence
w = Image.open(A + 'sash_lawn.png').convert('RGB').crop((0, 150, 216, 406)); w = ImageEnhance.Brightness(w).enhance(1.9); w = ImageEnhance.Color(w).enhance(.55); wa = grade(np.asarray(w), [.86, 1.0, .9], [18, 26, 20])
B = np.zeros((256, 512, 3), 'uint8')
for i, x in enumerate(range(-60, 512, 216)): 
    seg = wa if i % 2 == 0 else wa[:, ::-1]; a, b = max(0, x), min(512, x + 216); B[:, a:b] = seg[:, a - x:b - x]
for y in range(256):  # the banks, where the grass comes down to it
    d = min(y, 255 - y); edge = 22 + (np.sin(np.arange(512) * .09 + (0 if y < 128 else 2)) * 5 + rng.integers(-1, 2, 512)).astype(int); m = d < edge; B[y, m] = G[y % 208, m]
    sh = (d >= edge) & (d < edge + 4); B[y, sh] = (B[y, sh] * .55).astype('uint8')
rail = np.asarray(Image.open(O + 'run_rail.png').convert('RGBA')); plank = rail[9:15, 15:43, :3]   # one timber, six dots deep
D0, D1 = 256 - 62, 256 + 62
for n, y in enumerate(range(0, 256, 6)):
    row = np.concatenate([plank[:, ::(-1 if (n + k) % 2 else 1)] for k in range(6)], axis=1)[:, (n * 7) % 20:][:, :D1 - D0]
    row = np.clip(row.astype(float) * (1.5 + .12 * ((n * 5) % 3)) + np.array([30, 24, 14]), 0, 255); row[5] *= .62; h = min(6, 256 - y); B[y:y + h, D0:D1] = row[:h].astype('uint8')
B[:, D0 - 2:D0] = (B[:, D0 - 2:D0] * .4).astype('uint8'); B[:, D1:D1 + 2] = (B[:, D1:D1 + 2] * .4).astype('uint8')
Image.fromarray(B).save(O + 'in_bridge.png')
# a post of the handrail
p = Image.fromarray(rail).crop((4, 0, 15, 41)); p.save(O + 'in_post.png')
print('in_ground 512x208, in_bridge 512x256, in_post', p.size)
