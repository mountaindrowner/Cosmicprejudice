"""The Number of Horses (Chapter XVI): its pictures, made out of pictures we have.  python3 tools/make_g3_pails.py
   Stand-ins, till the real ones are bought: pa_horse (from i_riders), pa_pail (a barrel of nd_street), pa_trough (boards of kitchen_close).
   The puddles are the pools of the lower meadows, and will do."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, 'game/assets/img/')
op = lambda n: Image.open(G + n + '.png').convert('RGBA')

def cut_by_outline(im, poly, dark=80, sure=None):
    """whatever is inside the rough line, less the background that can be reached from the line without crossing a black outline"""
    w, h = im.size; m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(poly, fill=255); inside = np.array(m) > 0
    a = np.array(im.convert('RGB')).astype(int); lum = a.sum(2) / 3; wall = (lum < dark) | ((a[..., 0] - a[..., 1] > 21) & (lum < 170))   # dark, or the red-brown of horse and breeches
    if sure: k_ = Image.new('L', (w, h), 0); ImageDraw.Draw(k_).polygon(sure, fill=255); wall = wall | (np.array(k_) > 0)
    out = ~inside; todo = [(y, x) for y in range(h) for x in range(w) if inside[y, x] and not wall[y, x] and (y == 0 or x == 0 or y == h - 1 or x == w - 1 or out[y - 1, x] or out[y + 1, x] or out[y, x - 1] or out[y, x + 1])]
    seen = np.zeros((h, w), bool)
    for p in todo: seen[p] = True
    while todo:
        y, x = todo.pop()
        for q in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= q[0] < h and 0 <= q[1] < w and inside[q] and not wall[q] and not seen[q]: seen[q] = True; todo.append(q)
    keep = inside & ~seen
    if sure: k = Image.new('L', (w, h), 0); ImageDraw.Draw(k).polygon(sure, fill=255); keep |= np.array(k) > 0
    o = np.array(im); o[..., 3] = largest(keep); return Image.fromarray(o)

def small(im, k):
    """made smaller without a grey fringe"""
    a = np.array(im).astype(float); a[..., :3] *= a[..., 3:] / 255; p = Image.fromarray(a.astype('uint8'), 'RGBA').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    b = np.array(p).astype(float); al = b[..., 3:]; b[..., :3] = np.where(al > 0, b[..., :3] * 255 / np.maximum(al, 1), 0); b[..., 3] = np.where(b[..., 3] > 110, 255, 0); return Image.fromarray(b.clip(0, 255).astype('uint8'), 'RGBA')

def largest(mask):
    """only the largest piece of it"""
    h, w = mask.shape; lab = np.zeros((h, w), int); best, n = (0, 0), 0
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not lab[y, x]:
                n += 1; lab[y, x] = n; todo = [(y, x)]; c = 0
                while todo:
                    a, b = todo.pop(); c += 1
                    for q in ((a - 1, b), (a + 1, b), (a, b - 1), (a, b + 1)):
                        if 0 <= q[0] < h and 0 <= q[1] < w and mask[q] and not lab[q]: lab[q] = n; todo.append(q)
                if c > best[0]: best = (c, n)
    return ((lab == best[1]) * 255).astype('uint8')

def trim(im, pad=1):
    b = im.getbbox(); im = im.crop(b); o = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0)); o.paste(im, (pad, pad)); return o

# ---- a post-horse, and the boy on him ----
rid = op('i_riders')
head = [(70, 110), (84, 110), (85, 127), (90, 129), (90, 132), (87, 135), (86, 145), (83, 150), (72, 150), (70, 145), (68, 136), (65, 133), (65, 130), (69, 127)]
poly = [(68, 108), (86, 108), (88, 126), (93, 128), (93, 134), (90, 138), (90, 146), (104, 148), (108, 186), (112, 214), (115, 254), (104, 260), (102, 310), (88, 310), (88, 338), (66, 338), (56, 330), (54, 300), (48, 264), (46, 256), (30, 254), (29, 234), (42, 224), (46, 206), (46, 180), (45, 158), (47, 150), (58, 147), (67, 146), (65, 138), (62, 134), (62, 128), (66, 126)]
horse = trim(cut_by_outline(rid, poly, sure=head).crop((28, 100, 116, 340)))
small(horse, .35).save(G + 'pa_horse.png')
# the grey: the same horse, with the colour taken out of him but not out of the boy
a = np.array(horse).astype(float); hh, ww = a.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]
r, g, b = a[..., 0], a[..., 1], a[..., 2]; bay = (r > g + 14) & (g > b + 4) & (r > 60)          # the reddish brown of him
boy = (yy < 52) | ((xx > 34) & (yy < 96) & ~((xx < 52) & (yy > 60)))                              # hat, face, coat (not his head and neck in front of it)
legs = ((xx < 22) | (xx > 62)) & (yy > 96) & (yy < 156)                                           # the boy's boots on each side
is_horse = bay & ~boy & ~legs; lum = (r * .4 + g * .4 + b * .2)
for c in range(3): a[..., c] = np.where(is_horse, np.clip(lum * 1.55 + 26, 0, 232) * (1.0 if c < 2 else 1.03), a[..., c])
small(Image.fromarray(a.astype('uint8'), 'RGBA'), .35).save(G + 'pa_horse2.png')

# ---- puddles: the pools of the lower meadows, on cobbles ----
mea = op('meadow'); m = np.array(mea).astype(int)
def pool(box, k, name, grow=1):
    x0, y0, x1, y1 = box; c = m[y0:y1, x0:x1]; r, g, b = c[..., 0], c[..., 1], c[..., 2]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); wet = (mx - mn < 30) & (r + g + b > 290) & (b >= r - 22)
    im = Image.fromarray(np.dstack([c[..., :3], np.where(wet, 255, 0)]).astype('uint8'), 'RGBA')
    al = im.split()[3].filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)); im.putalpha(al)                    # little holes closed
    im.putalpha(Image.fromarray(largest(np.array(im.split()[3]) > 0)))
    im = small(trim(im, 3), k); al = im.split()[3]
    edge = al.filter(ImageFilter.MaxFilter(2 * grow + 1)); o = Image.new('RGBA', im.size, (20, 17, 14, 0)); o.putalpha(edge.point(lambda v: 150 if v else 0))  # the wet stones round it
    o.alpha_composite(ImageEnhance.Brightness(im).enhance(.78)); trim(o).save(G + name + '.png'); return o.size
print('puddles', pool((108, 48, 182, 102), .44, 'pa_puddle0'), pool((108, 48, 182, 102), .8, 'pa_big', 2))

# ---- a pail, turned over (a barrel of the same yard, lightened, warmed and narrowed) ----
st = op('nd_street'); bar = st.crop((39, 48, 59, 82)); bar = ImageEnhance.Contrast(ImageEnhance.Brightness(bar).enhance(3.4)).enhance(1.1)
ba = np.array(bar).astype(float); ba[..., :3] = np.clip(ba[..., :3] * .2 + ba[..., :3].mean(2, keepdims=True) * np.array([1.45, .98, .55]) * .8, 0, 255); bar = Image.fromarray(ba.astype('uint8'), 'RGBA')   # the colour of wood (lightened by itself, the shadows of the yard go blue)
w, h = bar.size; msk = Image.new('L', (w * 4, h * 4), 0); d = ImageDraw.Draw(msk); d.ellipse((2, 0, w * 4 - 3, 34), fill=255); d.rectangle((2, 17, w * 4 - 3, h * 4 - 22), fill=255); d.ellipse((2, h * 4 - 40, w * 4 - 3, h * 4 - 1), fill=255)
bar.putalpha(msk.resize((w, h), Image.LANCZOS).point(lambda v: 255 if v > 120 else 0))
pail = Image.new('RGBA', (w + 8, h), (0, 0, 0, 0))
for y in range(h):                                                                                 # narrower at the top, as a pail is at the bottom
    k = .66 + .34 * y / (h - 1); row = bar.crop((0, y, w, y + 1)).resize((max(1, round((w + 6) * k)), 1), Image.NEAREST); pail.paste(row, ((w + 8 - row.width) // 2, y))
pail = pail.resize((round(pail.width * .86), round(pail.height * .68)), Image.LANCZOS); pa = np.array(pail); pa[..., 3] = np.where(pa[..., 3] > 120, 255, 0); pail = Image.fromarray(pa)
al = pail.split()[3]; ring = al.filter(ImageFilter.MaxFilter(3)); o = Image.new('RGBA', pail.size, (14, 10, 8, 0)); o.putalpha(ring); o.alpha_composite(pail); trim(o).save(G + 'pa_pail.png')

# ---- the trough: boards of the kitchen table; with water in it, and turned over ----
kc = op('kitchen_close'); wood = ImageEnhance.Brightness(kc.crop((20, 150, 108, 260))).enhance(.62).rotate(90, expand=True)   # boards lying along it
def boards(w, h, dx=0): return wood.crop((dx, 8, dx + w, 8 + h))
def framed(im, c=(14, 10, 8, 255)): o = Image.new('RGBA', (im.width + 2, im.height + 2), c); o.paste(im, (1, 1)); return o
W_, D_, H_ = 62, 22, 9
# full: the top (a rim of board round water), and the near side under it
top = boards(W_, D_); tile = ImageEnhance.Brightness(mea.crop((128, 70, 154, 84))).enhance(.8); wat = Image.new('RGBA', (W_ - 10, D_ - 10))
for i in range(2):
    for j in range(1): q = tile if i % 2 == 0 else tile.transpose(Image.FLIP_LEFT_RIGHT); wat.paste(q if j == 0 else q.transpose(Image.FLIP_TOP_BOTTOM), (i * 26, j * 14))
top.paste(wat, (5, 5)); ImageDraw.Draw(top).rectangle((4, 4, W_ - 5, D_ - 5), outline=(14, 10, 8, 255))
side = ImageEnhance.Brightness(boards(W_, H_, 14)).enhance(.7)
full = Image.new('RGBA', (W_ + 2, D_ + H_ + 3), (0, 0, 0, 0)); full.paste(framed(side), (0, D_ + 1)); full.paste(framed(top), (0, 0)); full.save(G + 'pa_trough.png')
up = Image.new('RGBA', (W_ + 2, D_ + H_ + 3), (0, 0, 0, 0)); bot = boards(W_, D_, 20)
for x in (14, 44): ImageDraw.Draw(bot).rectangle((x, 0, x + 4, D_), fill=(52, 42, 34, 255), outline=(14, 10, 8, 255))   # the two battens under it
up.paste(framed(side), (0, D_ + 1)); up.paste(framed(bot), (0, 0)); up.save(G + 'pa_trough_up.png')
print('done', [(n, Image.open(G + n + '.png').size) for n in ('pa_horse', 'pa_horse2', 'pa_pail', 'pa_puddle0', 'pa_big', 'pa_trough', 'pa_trough_up')])
