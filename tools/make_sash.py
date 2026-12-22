"""The working parts of the window in The Sash, cut out of the paintings: frame, two sashes that really slide, catch, hands, and the view.
   python3 tools/make_sash.py   (reads assets/raw/art/sx_*.png, writes assets/raw/art/sash_*.png; then tools/build_assets.py)"""
import math
from PIL import Image
A = 'assets/raw/art/'
op = lambda n: Image.open(A + n + '.png').convert('RGBA')
new = lambda w, h: Image.new('RGBA', (w, h))
lum = lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11
def grade(im, m, add=(0, 0, 0)):
    o = im.copy(); p = o.load()
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = p[x, y]; p[x, y] = (min(255, int(r * m[0] + add[0])), min(255, int(g * m[1] + add[1])), min(255, int(b * m[2] + add[2])), 255 if a > 127 else 0)
    return o

# ---------- the window ----------
W = op('sx_window_c'); w = W.load()
def glass(c): # painted glass becomes glass: the bright edge stays, the rest lets the night through
    l = lum(c); return c[:3] + (235,) if l > 105 else (120, 150, 178, 120) if l > 78 else (96, 128, 158, 74) if l > 44 else (40, 58, 92, 46)
def panes(im, rects, dx, dy):
    p = im.load()
    for x0, y0, x1, y1 in rects:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): p[x - dx, y - dy] = glass(w[x, y])
# upper sash: x 36..181, y 34..196. its own bottom rail was hidden behind the lower sash: made from that sash's top rail, in shadow
up = new(146, 163); up.paste(W.crop((36, 34, 182, 182)), (0, 0)); p = up.load()
for y in range(172, 182):      # the catch belongs to the lower sash: paint it out here
    for x in range(98, 126): p[x - 36, y - 34] = w[x, 164 + (y - 172) % 8]
gl = W.copy(); G = gl.load()
for y in range(114, 182):      # the painter clouded the lower half of the upper glass: its shape is taken from the clear half
    for x in list(range(45, 104)) + list(range(112, 173)): G[x, y] = w[x, 226 - y]
sw = w; clean = W.copy(); w = clean.load()
for y in range(172, 182):
    for x in range(98, 126): w[x, y] = w[x, 164 + (y - 172) % 8]
w = G; panes(up, [(45, 45, 103, 181), (112, 45, 172, 181)], 36, 34); w = sw
rail = grade(W.crop((36, 182, 182, 197)), (.66, .68, .74)); up.paste(rail, (0, 148))
for y in range(182, 184):      # the bar crossing the rail where the catch stood
    for x in range(100, 126): up.putpixel((x - 36, y - 34), up.getpixel((60 - 36 + x % 9, y - 34)))
up.save(A + 'sash_upper.png')
# lower sash: x 32..184, y 172..349, the catch standing on top
lo = new(152, 178); lo.paste(W.crop((32, 182, 184, 350)), (0, 10)); q = lo.load()
panes(lo, [(43, 198, 103, 331), (113, 198, 173, 331)], 32, 172)
for y in range(172, 182):
    for x in range(100, 124):
        c, d = W.getpixel((x, y)), clean.getpixel((x, y))
        if c != d and not (c[2] > c[0] + 12 and lum(c) < 75): q[x - 32, y - 172] = c
for x in range(0, 152): # nothing but the catch above the rail
    for y in range(0, 10):
        if q[x, y][3] and (not 68 <= x <= 92 or y < 7 and 72 < x < 83 or y < 3): q[x, y] = (0, 0, 0, 0)
lo.save(A + 'sash_lower.png')
# the frame: everything else, with the channels the sashes run in carried down to the sill
fr = W.copy(); f = fr.load()
for y in range(34, 350):
    for x in range(32, 185):
        if 37 <= x <= 180: f[x, y] = (0, 0, 0, 0)
        elif y > 170: f[x, y] = w[x, 70 + (y - 70) % 95]
fr.save(A + 'sash_frame.png')

# ---------- outside ----------
S = op('sx_sky_a'); sky = new(216, 480); sky.paste(S.crop((0, 0, 216, 166)), (0, 0)); y = 166   # the plain part of the sky made taller, folded, so that no line shows
for k in range(4): b = S.crop((0, 142, 216, 166)); sky.paste(b.transpose(Image.FLIP_TOP_BOTTOM) if k % 2 == 0 else b, (0, y)); y += 24
sky.paste(S.crop((0, 166, 216, 384)), (0, y)); sky.crop((0, 0, 216, 384)).save(A + 'sash_sky.png')
op('sx_elm').save(A + 'sash_elm.png')
L = op('sx_lawn_b').transpose(Image.FLIP_LEFT_RIGHT); L = grade(L, (.86, .94, 1.12), (0, 2, 8)); lawn = new(216, 420); lawn.paste(L, (0, 0)); g = lawn.load()
for y in range(236, 420): # and more of it, for as far up as it means to come
    k = (y - 236) % 140; sy = 235 - (k if k < 70 else 139 - k); d = max(.5, 1 - (y - 236) / 300)
    for x in range(216): c = L.getpixel((x, sy)); g[x, y] = (int(c[0] * d), int(c[1] * d), int(c[2] * d), 255)
lawn.save(A + 'sash_lawn.png')

# ---------- Mr. Darcy ----------
# nine drawings, from his hands on the glass to his hands before him (tools/gen_darcy_free.py); the part of him that is off the picture is left out
DX, DW = 52, 164; rows = new(DW * 9, 384)
for n in range(9):
    D = op(f'sx_dfree_3_{n}') if n else grade(op('sx_darcy_b'), (1, 1, 1)); D = D.crop((0, 0, 216, 256)); o = new(216, 384); o.paste(D, (0, 0))
    for y in range(254, 384): o.paste(D.crop((0, 250, 216, 251)), (0, y))
    if n == 0: hold = o
    rows.paste(o.crop((DX, 0, 216, 384)), (n * DW, 0))
rows.quantize(96, method=2, dither=0).convert('RGBA').save(A + 'sash_darcy.png')

# ---------- Elizabeth's hand, without the handle the painter gave it, and with enough arm ----------
E = op('sx_ehand_0'); e = E.load(); h = new(60, 230); H = h.load()
keep = lambda c: c[3] > 127 and (c[2] >= c[0] - 12)
for y in range(20, 93):
    for x in range(33, 63):
        c = e[x, y]
        if keep(c) and (lum(c) > 60 or any(0 <= x + a < 96 and keep(e[x + a, y + b]) and lum(e[x + a, y + b]) > 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)))): H[x - 20, y - 20] = c
cut = 66
for y in range(cut, 230): # the forearm comes on towards us, and widens
    s = 1 + (y - cut) / 300
    for x in range(60):
        u = (x - 29) / s + 29; H[x, y] = H[int(round(u)), cut - 1] if 0 <= u < 59.5 else (0, 0, 0, 0)
grade(h, (.9, .95, 1.05)).save(A + 'sash_eliz.png')
grade(op('sx_roots_3'), (.95, 1, 1.05)).save(A + 'sash_root.png')

# ---------- the catch, close to ----------
R = op('sx_rails')
def beam(y0, y1, cut0, cut1, extra): # a rail, made as deep as it needs to be out of its own middle
    a = R.crop((0, y0, 216, cut1)); m = R.crop((0, cut0, 216, cut1)).transpose(Image.FLIP_LEFT_RIGHT); b = R.crop((0, cut1, 216, y1)); o = new(216, y1 - y0 + extra); o.paste(a, (0, 0)); y = cut1 - y0
    while y < cut1 - y0 + extra: o.paste(m.crop((0, 0, 216, min(m.height, cut1 - y0 + extra - y))), (0, y)); y += m.height
    o.paste(b, (0, cut1 - y0 + extra)); return o
top, bot = beam(144, 186, 156, 176, 20), beam(196, 242, 204, 226, 26)
bars = R.crop((0, 242, 216, 384)); by = bars.load()
C = new(216, 384); y1 = 116; y2 = y1 + top.height; y3 = y2 + 3 + bot.height
for x in range(216):
    for y in range(384):
        if y1 <= y < y3: C.putpixel((x, y), (6, 8, 12, 255)); continue
        yy = min(141, y - y3) if y >= y3 else min(141, y1 - 1 - y); near = min(abs(x - v) for v in (101, 114, 184, 195)); bar = 101 <= x <= 113 or 184 <= x <= 195
        C.putpixel((x, y), by[x, 40 + yy % 90] if bar else (96, 128, 158, 110) if yy < 2 else (96, 128, 158, 70) if yy < 6 or near < 5 else (40, 58, 92, 46))
C.paste(top, (0, y1)); C.paste(bot, (0, y2 + 3)); print('close: top rail', y1, y2, 'lower rail', y2 + 3, y3)
wood = grade(C, (.6, .65, .72)); 
for x in range(216):
    for y in range(384):
        if C.getpixel((x, y))[3] < 255: wood.putpixel((x, y), C.getpixel((x, y)))
wood.save(A + 'sash_close2.png')
# lever: the arm swings, the plate does not
V = op('sx_lever_0'); v = V.load(); CX, CY = 54, 88.5
poly = [(40, 82), (46, 76), (57, 73), (64, 67), (76, 52), (81, 40), (81, 27), (75, 24), (75, 8), (96, 8), (96, 26), (94, 46), (88, 62), (80, 73), (73, 81), (69, 90), (66, 98)]
def inp(x, y):
    r = False
    for i in range(len(poly)):
        (ax, ay), (bx, by_) = poly[i], poly[i - 1]
        if (ay > y) != (by_ > y) and x < (bx - ax) * (y - ay) / (by_ - ay) + ax: r = not r
    return r
arm, plate = new(128, 128), new(128, 128); a, l = arm.load(), plate.load()
for y in range(128):
    for x in range(128):
        if v[x, y][3] < 128: continue
        if math.hypot(x - CX, y - CY) < 14.6 or inp(x + .5, y + .5): a[x, y] = v[x, y][:3] + (255,)
        else: l[x, y] = v[x, y][:3] + (255,)
for y in range(128):
    for x in range(128):
        if a[x, y][3] and math.hypot(x - CX, y - 90) < 25.5: l[x, y] = (52, 42, 34, 255)
for y in range(60, 98):         # what lay under the arm, from the other side of the plate
    for x in range(55, 128): m = 108 - x; l[x, y] = l[m, y] if 0 <= m else (0, 0, 0, 0)
plate.crop((24, 60, 84, 120)).save(A + 'sash_plate.png')
N, STEP, SZ = 20, 5, 172; big = arm.resize((128 * 6, 128 * 6), 0); sheet = new(SZ * 5, SZ * 4)
for n in range(N): # turned at six times the size and brought down again, so that it keeps clean pixels
    t = math.radians(n * STEP); co, si = math.cos(t), math.sin(t); o = new(SZ, SZ); O = o.load(); B = big.load()
    for y in range(SZ):
        for x in range(SZ):
            dx, dy = x + .5 - SZ / 2, y + .5 - SZ / 2; count = {}
            for ox, oy in ((-.3, -.3), (.3, -.3), (0, 0), (-.3, .3), (.3, .3)):
                ux, uy = (dx + ox) * co + (dy + oy) * si + CX + .5, -(dx + ox) * si + (dy + oy) * co + CY + .5; i, j = int(ux * 6), int(uy * 6); c = B[i, j] if 0 <= i < 768 and 0 <= j < 768 else (0, 0, 0, 0); count[c] = count.get(c, 0) + 1
            O[x, y] = max(count, key=count.get)
    sheet.paste(o, (n % 5 * SZ, n // 5 * SZ))
sheet.save(A + 'sash_lever.png')

K = op('sx_keeper_0').transpose(Image.ROTATE_270); K.save(A + 'sash_keeper.png')
Q = grade(op('sx_handle_12'), (.84, .9, 1.02)); h2 = new(50, 40); h2.paste(Q.crop((0, 0, 27, 40)), (0, 0)); h2.paste(Q.crop((41, 0, 64, 40)), (27, 0)); h2.save(A + 'sash_handle.png')
# what his hands leave on the glass. they are his own hands, near enough
D = hold; pr = new(216, 160)
for (x0, y0, x1, y1), (dx, dy) in (((114, 78, 147, 124), (3, -2)), ((172, 104, 213, 152), (2, -3))):
    for y in range(y0 - 14, y1):
        for x in range(x0, x1):
            c = D.getpixel((x, max(y0, int(y1 - (y1 - y) / 1.3))))
            if c[3] > 127 and c[2] > 84 and lum(c) > 84 and (x + y) % 2: pr.putpixel((x + dx, y + dy), (190, 214, 228, 120))
pr.save(A + 'sash_prints.png')
B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; m = new(76, 60)
for y in range(60):
    for x in range(76):
        d = 1 - math.hypot((x - 38) / 38, (y - 30) / 30)
        if d * 1.5 > (B4[(y & 3) * 4 + (x & 3)] + .5) / 16: m.putpixel((x, y), (206, 222, 232, 70))
m.save(A + 'sash_mist.png')
