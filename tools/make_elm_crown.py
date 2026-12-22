"""The elm outside the Netherfield window was painted cropped at the top. This grows the rest of the crown out of the tree's own leaf clusters.
   python3 tools/make_elm_crown.py      (run once: it does nothing if the crown is already there; then tools/build_assets.py)"""
import math, random
from PIL import Image
P, UP, H0 = 'game/assets/img/lawn_piece.png', 64, 256
im = Image.open(P).convert('RGBA')
if im.height != H0: raise SystemExit('already done')
R = random.Random(11)
out = Image.new('RGBA', (im.width, H0 + UP)); out.alpha_composite(im, (0, UP))
px = im.load()
# leaf clusters, cut out along the leaves: (centre, radii) in the painting
SRC = [((58, 44), (19, 10)), ((62, 9), (20, 9)), ((36, 68), (16, 8)), ((150, 48), (20, 11)), ((112, 62), (20, 12)), ((104, 10), (16, 9)), ((60, 108), (13, 7)), ((144, 8), (18, 8))]
def cluster(c, r):
    w, h = r[0] * 2 + 1, r[1] * 2 + 1; o = Image.new('RGBA', (w, h)); q = o.load(); ph = [R.random() * 6.3 for _ in range(3)]
    for y in range(h):
        for x in range(w):
            u, v = (x - r[0]) / r[0], (y - r[1]) / r[1]; a = math.atan2(v, u); edge = .84 + .1 * math.sin(a * 5 + ph[0]) + .07 * math.sin(a * 9 + ph[1]) + R.uniform(-.05, .05)
            X, Y = c[0] - r[0] + x, c[1] - r[1] + y
            if math.hypot(u, v) < edge and 0 <= X < im.width and 0 <= Y < H0 and px[X, Y][3] > 128: q[x, y] = px[X, Y]
    # a dark line round it, as the painter outlined every cluster
    e = o.copy(); k = e.load()
    for y in range(h):
        for x in range(w):
            if q[x, y][3] and any(not (0 <= x + dx < w and 0 <= y + dy < h) or not q[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): k[x, y] = (14, 18, 18, 255)
    return e.transpose(Image.FLIP_LEFT_RIGHT) if R.random() < .5 else e
top = lambda x: UP - 56 * math.sqrt(max(0, 1 - ((x - 140) / 104) ** 2))   # the dome of the crown
crown = Image.new('RGBA', out.size); k = crown.load()
for y in range(UP + 3):
    for x in range(im.width):
        if y > top(x) + 13 + 3 * math.sin(x * .5) and x > 54 + max(0, y - UP + 20) * 1.3 + 4 * math.sin(y * .9): k[x, y] = (23, 32, 31, 255) if R.random() < .8 else (32, 42, 38, 255)
spots = [(x + R.randint(-4, 4), y + R.randint(-3, 3)) for y in range(6, UP + 6, 8) for x in range(44, 226, 13) if y > top(x) + 5]
for x, y in sorted(spots, key=lambda s: s[1]):
    if R.random() < .17: continue   # gaps, where the dark shows
    c = cluster(*R.choice(SRC)); 
    if y + c.height // 2 > UP + 8: y = UP + 8 - c.height // 2
    X, Y = x - c.width // 2, y - c.height // 2; crown.alpha_composite(c, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
out.alpha_composite(crown.crop((0, 0, im.width, UP + 9))); out.save(P)
