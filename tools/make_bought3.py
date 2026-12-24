"""Chapters XVI to XXIII: the pictures bought at the end, put in the places of the stand-ins (same names, so the games are not touched).
   From assets/raw/art (b_*, face_MISSH, v_MISSH_*).  python3 tools/make_bought3.py"""
import os, numpy as np
from PIL import Image, ImageOps, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/assets/raw/art/'; G = R + '/game/assets/img/'; P = R + '/game/assets/port/'
def small(im, w=None, h=None, sharp=1.3):  # a large painting of a small thing, made the size it is in the game
    im = im.convert('RGBA'); im = im.crop(im.getbbox()); z = w / im.width if w else h / im.height; q = im.resize((max(1, round(im.width * z)), max(1, round(im.height * z))), Image.LANCZOS)
    a = q.split()[3].point(lambda v: 255 if v > 110 else 0); q = ImageEnhance.Sharpness(q).enhance(sharp); q.putalpha(a); return q
def edge(im, c=(34, 22, 14, 255)):  # a dark line round it, as the other things have
    a = im.split()[3]; o = Image.new('RGBA', (im.width + 2, im.height + 2), (0, 0, 0, 0)); m = Image.new('L', o.size, 0)
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): m.paste(255, (dx, dy), a)
    o.paste(Image.new('RGBA', o.size, c), (0, 0), m); o.paste(im, (1, 1), im); return o
def on(size, im, low=True):  # in the middle of a picture of the old size, standing on its lower edge
    o = Image.new('RGBA', size, (0, 0, 0, 0)); o.paste(im, ((size[0] - im.width) // 2, size[1] - im.height if low else (size[1] - im.height) // 2), im); return o
src = lambda n: Image.open(A + n + '.png').convert('RGBA')
# XVI: the pail, and the horse-trough; and the trough turned over, which is the same trough with boards where the water was
on((25, 25), edge(small(src('b_pail_0'), h=23))).save(G + 'pa_pail.png')
tr = small(src('b_trough_0'), w=62, sharp=1.2); a = np.asarray(tr).astype(float); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
water = (al > 0) & (b > r + 6); ys, xs = np.nonzero(water); up = a.copy()
for y, x in zip(ys, xs):  # each piece of water takes the board straight below it on the front of the trough, a little lighter for being uppermost
    col = np.nonzero((al[:, x] > 0) & ~water[:, x] & (np.arange(a.shape[0]) > ys[xs == x].max() + 2))[0]
    if len(col): up[y, x, :3] = np.clip(a[col[min(len(col) - 1, (y - ys.min()) % max(1, len(col) - 3))], x, :3] * 1.12 + 6, 0, 255)
on((64, 34), edge(tr)).save(G + 'pa_trough.png'); on((64, 34), edge(Image.fromarray(up.astype(np.uint8)))).save(G + 'pa_trough_up.png')
# XVIII: her bonnet
bon = src('b_bonnet_1'); on((42, 28), edge(small(bon, h=26)), False).save(G + 'qu_i_bonnet.png'); on((24, 16), edge(small(bon, h=14, sharp=1.5)), False).save(G + 'qu_bonnet.png')
# XIX: the partridge. They were painted flying to the left, and the game has them flying to the right
for n, s, w in (('sh_bird0', 'b_bird_up_5', 34), ('sh_bird1', 'b_bird_down_1', 34)): edge(ImageOps.mirror(small(src(s), w=w)), (40, 26, 16, 255)).save(G + n + '.png')
edge(ImageOps.mirror(small(src('b_bird_sit_4'), h=33)), (40, 26, 16, 255)).save(G + 'sh_sit.png')
# XXII: the lady at the long window, and the little boy in the glass; XXIII: the last picture; XVIII: the stairs in Gracechurch Street
def raised(im, by):  # the words of the story stand over the lower third of a picture: what matters in it is moved up clear of them, and the floor carried on below
    im = im.convert('RGB'); o = Image.new('RGB', im.size); o.paste(im.crop((0, by, im.width, im.height)), (0, 0)); o.paste(ImageEnhance.Brightness(ImageOps.flip(im.crop((0, im.height - by, im.width, im.height)))).enhance(.55), (0, im.height - by)); return o
for n, s, by in (('pem_lady', 'b_lady_0', 0), ('pem_boy', 'b_boy_0', 0), ('i_listen', 'b_listen', 100), ('i_stairs', 'b_stairs', 92)): raised(src(s), by).save(G + n + '.png', optimize=True)
# what is sometimes in the sky behind the house, on the title: the lit cloud and what hangs out of it, without the frame it was painted in
sk = src('b_sky').convert('RGB'); k = np.asarray(sk).astype(int); inner = np.abs(k - k[0, 0]).sum(2) > 24; ys, xs = np.nonzero(inner); sk = sk.crop((xs.min() + 1, ys.min() + 1, xs.max(), ys.max()))
# it is kept as light only (how much of the lightning reaches each piece of sky), half as large again, for it is a long way off and very large
lt = np.asarray(sk.convert('L').resize((round(sk.width * 1.4), round(sk.height * 1.4)), Image.BICUBIC)).astype(float); lt = np.clip((lt - 46) / 150, 0, 1) ** .8
Image.fromarray((lt[45:195, 62:278] * 255).astype(np.uint8)).save(G + 'tt_flash.png', optimize=True)
# Miss Harrington: her face and its five mouths in one strip, as the others are
row = [A + 'face_MISSH.png'] + [A + f'v_MISSH_{v}.png' for v in ('rest', 'open', 'round', 'teeth', 'smile')]; st = Image.new('RGBA', (128 * 6, 128))
for i, f in enumerate(row): st.paste(Image.open(f).convert('RGBA').resize((128, 128), Image.NEAREST), (128 * i, 0))
st.save(P + 'MISSH.png', optimize=True)
print({n: Image.open(G + n + '.png').size for n in ('pa_pail', 'pa_trough', 'pa_trough_up', 'qu_bonnet', 'qu_i_bonnet', 'sh_bird0', 'sh_bird1', 'sh_sit', 'pem_lady', 'pem_boy', 'i_listen', 'i_stairs', 'tt_flash')})
# Lydia after the yellow house: the same face, and one lock of her hair gone white. Nobody speaks of it
d = np.asarray(Image.open(P + 'LYDIA.png').convert('RGBA')).astype(int).copy()
for f in range(d.shape[1] // 128):
    for y in range(30, 106):
        cx = 98 + 3 * np.sin(y / 6.5)
        for x in range(88, 108):
            r, g, b, al = d[y, f * 128 + x]
            if al < 200 or r + g + b > 300 or r < b or abs(x - cx) > 2.8 - (y > 94) * (y - 94) * .2: continue     # only her hair, and only the one curl
            lum = (r + g + b) / 3; v = min(236, 128 + lum * 1.25); d[y, f * 128 + x, :3] = (v, v - 2, v - 8) if abs(x - cx) < 2.2 else (v - 46, v - 48, v - 46)
Image.fromarray(d.astype(np.uint8)).save(P + 'LYDIA2.png', optimize=True)
# the title, late: somebody at a window, a long way off (the lady of the long window, made very small; she is never drawn at more than half strength)
fig = src('b_lady_0').crop((64, 104, 166, 330)).resize((6, 14), Image.LANCZOS); fig.putalpha(Image.new('L', fig.size, 255)); f = np.asarray(fig).copy(); f[0, [0, 5], 3] = 0; f[1, [0, 5], 3] = 0; Image.fromarray(f).save(G + 'tt_fig.png')
