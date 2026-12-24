"""Immediately Below (Chapter XVII): its pictures, made out of pictures we have.  python3 tools/make_g3_below.py
   bl_pile, bl_pile_b, bl_pile_c: the folded linen of i_silk, as it is and farther in.
   bl_press: a stand-in for the linen-press, till the real one is bought: boards of kitchen_close, stained."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, 'game/assets/img/')
op = lambda n: Image.open(G + n + '.png').convert('RGBA')

def small(im, k):
    a = np.array(im).astype(float); a[..., :3] *= a[..., 3:] / 255; p = Image.fromarray(a.astype('uint8'), 'RGBA').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    b = np.array(p).astype(float); al = b[..., 3:]; b[..., :3] = np.where(al > 0, b[..., :3] * 255 / np.maximum(al, 1), 0); b[..., 3] = np.where(b[..., 3] > 110, 255, 0); return Image.fromarray(b.clip(0, 255).astype('uint8'), 'RGBA')
def trim(im, pad=1):
    im = im.crop(im.getbbox()); o = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0)); o.paste(im, (pad, pad)); return o
def shade(im, k, tint=(1, 1, 1)):
    a = np.array(im).astype(float)
    for c in range(3): a[..., c] *= k * tint[c]
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')

# ---- a pile of sheets ----
silk = op('i_silk'); poly = [(4, 96), (8, 83), (50, 57), (84, 36), (89, 33), (94, 35), (143, 61), (146, 66), (146, 77), (139, 80), (131, 83), (117, 100), (104, 115), (68, 139), (61, 140), (56, 138), (4, 104)]
m = Image.new('L', silk.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); cl = silk.copy(); cl.putalpha(m)
pile = small(trim(cl), .5); pile.save(G + 'bl_pile.png'); shade(pile, .62, (1, .95, .88)).save(G + 'bl_pile_b.png'); shade(pile, .36, (1, .9, .8)).save(G + 'bl_pile_c.png')

# ---- the press, open: sides, top, three shelves, and the dark behind ----
kc = op('kitchen_close'); oak = (.60, .40, .27)
base = kc.crop((4, 70, 70, 225))                                  # clean boards, standing
def tiled(src, w, h, dx=0):
    o = Image.new('RGBA', (w, h)); bw, bh = src.size
    for j in range(0, h, bh):
        for i in range(-dx % bw - bw, w, bw):
            t = src; n = (i + dx) // bw; t = t.transpose(Image.FLIP_LEFT_RIGHT) if n % 2 else t; t = t.transpose(Image.FLIP_TOP_BOTTOM) if (j // bh) % 2 else t; o.paste(t, (i, j))
    return o
def wood(w, h, k=1.0, dx=0, lying=False): return shade(tiled(base.rotate(90, expand=True) if lying else base, w, h, dx), k, oak)
W, H = 216, 384; press = Image.new('RGBA', (W, H), (10, 7, 5, 255)); d = ImageDraw.Draw(press)
back = wood(120, 384, .2); press.paste(back, (0, 0)); press.paste(back.transpose(Image.FLIP_LEFT_RIGHT), (108, 0))
g = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(g)                                  # darker towards the middle of the back
for i in range(60): gd.rectangle((18 + i, 26 + i, W - 19 - i, H - 30 - i), fill=min(255, i * 5))
press.paste(Image.new('RGBA', (W, H), (6, 4, 3, 255)), (0, 0), g.point(lambda v: int(v * .75)))
SH = [130, 236, 342]
for y in SH:                                                                           # a shelf: its top, and its edge towards us
    press.paste(wood(184, 6, .5, 10, True), (16, y)); press.paste(wood(184, 7, .82, 40, True), (16, y + 6)); d.line((16, y, 199, y), fill=(12, 8, 6, 255)); d.line((16, y + 6, 199, y + 6), fill=(12, 8, 6, 255)); d.line((16, y + 13, 199, y + 13), fill=(12, 8, 6, 255))
for x in (0, 198):                                                                     # the two sides
    press.paste(wood(18, 384, .9, 30 if x else 70), (x, 0)); d.line((17 if x == 0 else 198, 0, 17 if x == 0 else 198, H), fill=(12, 8, 6, 255))
press.paste(wood(216, 26, .95, 0, True), (0, 0)); d.line((0, 26, W, 26), fill=(12, 8, 6, 255)); d.line((0, 22, W, 22), fill=(36, 24, 16, 255))
press.paste(wood(216, 29, .8, 90, True), (0, 355)); d.line((0, 355, W, 355), fill=(12, 8, 6, 255))
press.save(G + 'bl_press.png'); print('pile', pile.size, 'press', press.size)
