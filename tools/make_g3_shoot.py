"""Chapter XIX, Mr. Bingley Shoots: a field in September, and birds, out of pictures we already have (the hens of Chapter X).  python3 tools/make_g3_shoot.py"""
import os
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageEnhance, ImageChops
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = R + '/game/assets/img/'
src = Image.open(G + 'x_hens.png').convert('RGB'); W, H = src.size; px = src.load()
# ---- which pixels are hen: whatever below the fence is not the colour of grass, and the dark line round it
hen = Image.new('L', (W, H), 0); hp = hen.load()
for y in range(173, 270):
    for x in range(26, 196):
        r, g, b = px[x, y]
        if r - g > 5 or (r + g + b) < 150: hp[x, y] = 255
solid = hen.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))   # small holes closed
def components(m, box):
    mp = m.load(); seen = set(); out = []
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if mp[x, y] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); pts = []
                while st:
                    cx, cy = st.pop(); pts.append((cx, cy))
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        q = (cx + dx, cy + dy)
                        if box[0] <= q[0] < box[2] and box[1] <= q[1] < box[3] and mp[q] and q not in seen: seen.add(q); st.append(q)
                out.append(pts)
    return sorted(out, key=len, reverse=True)
# ---- the field without them: grass from lower down (drawn finer, as it is farther off), and brought to the tone of the place
field = src.copy(); fp = field.load(); wide = solid.filter(ImageFilter.MaxFilter(7)); wp = wide.load()
def tone(y, xs):
    v = [px[x, yy] for yy in range(max(0, y - 5), min(H, y + 6)) for x in xs(yy)]; return [sum(c[i] for c in v) / max(1, len(v)) for i in range(3)]
for y in range(168, 276):
    if not any(wp[x, y] for x in range(W)): continue
    sy = 272 + round((y - 168) * .48); a = tone(y, lambda yy: [x for x in range(W) if not wp[x, yy]]); b = tone(sy, lambda yy: range(W))
    for x in range(W):
        if wp[x, y]:
            q = px[(round(x * .8) + 47) % W, sy]; fp[x, y] = tuple(max(0, min(255, round(.45 * q[i] * a[i] / max(1, b[i]) + .55 * a[i] + ((x * 7 + y * 13) % 5 - 2)))) for i in range(3))
# ---- no great house: this is Longbourn's land. The mist and the far trees go on across
for y in range(38, 94):
    for x in range(80, 200):
        t = (x - 80) % 108; fp[x, y] = px[78 - t if t < 54 else 24 + (t - 54), y]
# ---- September: the grass is stubble, and the light is warmer
warm = Image.new('RGB', (W, H), (214, 178, 104)); m = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m)
for y in range(H): md.line([(0, y), (W, y)], fill=int(34 + 86 * max(0, min(1, (y - 96) / 90.0))))
field = Image.composite(warm, field, m.point(lambda v: v)); field = Image.blend(src.copy() if False else field, field, 1)
field = ImageEnhance.Contrast(field).enhance(1.06)
field.save(G + 'sh_field.png')
# ---- the birds
def edge(im, c=(40, 26, 16, 255)):
    a = im.split()[3]; o = Image.new('RGBA', (im.width + 2, im.height + 2), (0, 0, 0, 0)); mm = Image.new('L', o.size, 0)
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): mm.paste(255, (dx, dy), a)
    o.paste(Image.new('RGBA', o.size, c), (0, 0), mm); o.paste(im, (1, 1), im); return o
pts = components(solid, (30, 218, 60, 268))[0]; x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts) + 1; y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts) + 1   # the hen at the left of the front row, by herself
one = Image.new('L', (W, H), 0); op = one.load()
for q in pts: op[q] = 255
cut = src.crop((x0, y0, x1, y1)).convert('RGBA'); cut.putalpha(one.crop((x0, y0, x1, y1)))
# a partridge is greyer than a hen, and has no comb to speak of
g = ImageOps.grayscale(cut.convert('RGB')); grey = Image.merge('RGB', (g.point(lambda v: min(255, int(v * 1.08))), g.point(lambda v: int(v * .98)), g.point(lambda v: int(v * .86))))
bird = Image.blend(cut.convert('RGB'), grey, .6).convert('RGBA'); bird.putalpha(cut.split()[3])
sit = bird.resize((round(bird.width * .7), round(bird.height * .7)), Image.LANCZOS); a = sit.split()[3].point(lambda v: 255 if v > 120 else 0); sit.putalpha(a); sit = sit.crop(sit.getbbox()); sit.save(G + 'sh_sit.png')
# on the wing: the body from behind, made short, and a wing each side out of its own back feathers
bw, bh = sit.size; body = sit.crop((0, 0, bw, int(bh * .72))).resize((int(bw * .8), int(bh * .5)), Image.LANCZOS); ab = body.split()[3].point(lambda v: 255 if v > 120 else 0); body.putalpha(ab)
fe = bird.crop((int(bird.width * .2), int(bird.height * .3), int(bird.width * .8), int(bird.height * .7))).resize((13, 6), Image.LANCZOS).convert('RGBA'); wm = Image.new('L', (13, 6), 0); ImageDraw.Draw(wm).polygon([(0, 2), (4, 0), (12, 1), (12, 3), (5, 5), (0, 5)], fill=255); fe.putalpha(wm)
def flying(ang):
    o = Image.new('RGBA', (40, 30), (0, 0, 0, 0)); cx, cy = 20, 17
    for side in (1, -1):
        w = fe if side > 0 else ImageOps.mirror(fe); w = w.rotate(ang * side, expand=True, resample=Image.NEAREST)
        ox = cx + 3 if side > 0 else cx - 3 - w.width; oy = cy - 2 - (w.height if ang > 0 else 2) + (0 if ang > 0 else 0)
        o.paste(w, (ox, oy), w)
    o.paste(body, (cx - body.width // 2, cy - body.height // 2), body); return edge(o.crop(o.getbbox()))
flying(32).save(G + 'sh_bird0.png'); flying(-24).save(G + 'sh_bird1.png'); edge(sit).save(G + 'sh_sit.png')
print('made', [f for f in sorted(os.listdir(G)) if f.startswith('sh_')])

# Mr. Bingley's gun: a fowling-piece set down pixel by pixel, the butt to the left; it is turned about his shoulder in the game.
# (A stand-in of our own making, in the place of the plain stroke there was before.)
def gun():
    W_, H_ = 56, 11; im = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); px = im.load()
    OUT, W1, W2, W3, S1, S2, S3, BR = (28, 20, 14, 255), (150, 98, 58, 255), (116, 72, 40, 255), (82, 50, 28, 255), (170, 172, 178, 255), (120, 122, 130, 255), (78, 80, 90, 255), (201, 164, 106, 255)
    body = {}
    for x in range(0, 17):                       # the stock: deep at the butt, and narrowing to the wrist
        top = 3 if x > 5 else 2; bot = 8 - round(x * 3 / 16)
        for y in range(top, bot + 1): body[(x, y)] = W1 if y == top else W3 if y == bot else W2
    for x in range(17, 38): body[(x, 6)] = W3; body[(x, 5)] = W2          # the fore-end under the barrel
    for x in range(15, 55): body[(x, 3)] = S1; body[(x, 4)] = S2 if x < 54 else S3   # the barrel
    for x in range(38, 55): body[(x, 5)] = S3                              # the ramrod
    for p in [(15, 2), (16, 2), (17, 2), (16, 1)]: body[p] = BR            # the lock, and the cock above it
    for p in [(12, 7), (13, 8), (14, 8), (15, 8), (16, 7)]: body[p] = BR   # the guard
    for (x, y) in list(body):                                              # and a dark line round all of it
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in body and 0 <= q[0] < W_ and 0 <= q[1] < H_: px[q] = OUT
    for q, c in body.items(): px[q] = c
    return im
gun().save(G + 'sh_gun.png')
