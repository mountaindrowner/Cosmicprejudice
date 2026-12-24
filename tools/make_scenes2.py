#!/usr/bin/env python3
"""The rooms and close-ups of Chapters XI to XV, cut, joined and re-coloured out of pictures the project already has. Nothing here is bought.
Run after make_volume2.py. Writes game/assets/img. Name the ones wanted, or all are made."""
import os, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art"); G = os.path.join(R, "game/assets/img")
W, H = 216, 384; rng = np.random.default_rng(7)
def op(n):
    p = os.path.join(A, n + ".png"); return Image.open(p if os.path.exists(p) else os.path.join(G, n + ".png")).convert("RGBA")
gm = lambda n: Image.open(os.path.join(G, n + ".png")).convert("RGBA")
def shore(n):  # the farther bank without the black twigs before it
    a = arr(gm(n))
    for y in range(96, 120):
        for x in range(W):
            if x < 158 and a[y, x, :3].mean() < 44 or x >= 158 and y > 112 and a[y, x, :3].mean() < 30: a[y, x] = a[y - 1, x]
    return img(a)
def save(im, n, q=0):
    im = im.convert("RGBA")
    if q: a = im.getchannel("A"); im = im.convert("RGB").quantize(q, dither=Image.Dither.NONE).convert("RGBA"); im.putalpha(a)
    im.save(os.path.join(G, n + ".png"), optimize=True); print(n, im.size)
crop = lambda im: im.crop(im.getbbox())
arr = lambda im: np.array(im).astype(float)
img = lambda a: Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
lum = lambda a: a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
size = lambda im, w, h: im.resize((max(1, round(w)), max(1, round(h))), Image.NEAREST)
up = lambda im, s: size(im, im.width * s, im.height * s)
def cut(im, *polys):
    m = Image.new("L", im.size); d = ImageDraw.Draw(m)
    for p in polys: d.polygon(p, fill=255)
    a = np.array(im); a[..., 3] = np.minimum(a[..., 3], np.array(m)); return Image.fromarray(a)
def tone(im, k, col, gain=1.0, off=0):
    a = arr(im); l = lum(a)
    for i in range(3): a[..., i] = (a[..., i] * (1 - k) + l * col[i] * k) * gain + off
    return img(a)
def put(im, s, x, y, h=None, foot=True):  # a cut-out figure standing at (x, y), h high
    if h: s = up(s, h / s.height)
    im.alpha_composite(s, (max(0, round(x - s.width / 2)), max(0, round(y - s.height if foot else y))), (max(0, -round(x - s.width / 2)), max(0, -round(y - s.height if foot else y)))) if x - s.width / 2 < W and y - s.height < H else None
MAKE = {}
def makes(f): MAKE[f.__name__] = f; return f
def figure(who, d="S", n=0):  # one of the company, whole
    return crop(Image.open(os.path.join(R, "assets/raw/cast", who, f"{d}.png" if n is None else f"{d}{n}.png")).convert("RGBA"))

@makes
def rosings_room():  # the drawing-room in Grosvenor Street, turned about and hung with crimson
    a = arr(flip(op("grosvenor"))); r, g, b = a[..., 0], a[..., 1], a[..., 2]; l = lum(a); green = np.clip((g - r + 6) / 14, 0, 1) * (l > 18); xx = np.arange(W)[None, :]; yy = np.arange(H)[:, None]; green = np.where((xx > 171) & (xx < 215) & (yy > 46) & (yy < 160) & (l > 96) | (xx > 76) & (xx < 90) & (yy > 82) & (yy < 140) & (l > 96), 0, green)
    red = np.stack([l * 1.28 + 8, l * .50, l * .47], -1); a[..., :3] = a[..., :3] * (1 - green[..., None]) + red * green[..., None]
    pale = (l > 140) & (green < .5); a[..., 0] = np.where(pale, a[..., 0] * 1.06, a[..., 0]); a[..., 2] = np.where(pale, a[..., 2] * .80, a[..., 2]); save(img(a), "rosings_room")

@makes
def rosings_table():  # two hundred feet of it. Seen from Elizabeth's chair: one point of sight, and everything goes to it
    F, VX, VY = 210, 108, 96; out = np.zeros((H, W, 4)); out[..., 3] = 255; yy, xx = np.mgrid[0:H, 0:W]; X = (xx - VX + .5) / F; Y = (yy - VY + .5) / F; FAR = 61.; WALL = 3.1; TOP = -2.7; FLOOR = 1.35; TAB = .62; HW = .56
    zb = np.full((H, W), 1e9)
    def shade(z): return np.clip(1.05 - z / 46, .30, 1) * (.86 + .14 * np.sin(z * 2.85))  # a candle, and then a candle
    def plane(z, hit, col, dim=1):
        ok = hit & (z > 0) & (z < FAR) & (z < zb); zb[ok] = z[ok]; s = (shade(z) * dim)[..., None]; out[..., :3] = np.where(ok[..., None], col * s, out[..., :3])
    with np.errstate(all="ignore"):
        z = FLOOR / Y; u = X * z; f = arr(op("mn_table") if False else gm("mn_table")); tu = np.clip(((u / WALL) * .5 + .5) * 215, 0, 215); tu = np.nan_to_num(tu).astype(int); tv = (185 + np.nan_to_num(z * 45) % 34).astype(int); rug = np.array([92, 44, 34.]) * (.8 + .2 * ((np.nan_to_num(u * 6).astype(int) + np.nan_to_num(z * 6).astype(int)) % 2))[..., None]; wood = np.array([70, 46, 32.]) * (.85 + .15 * (np.nan_to_num(u * 7).astype(int) % 2))[..., None]
        plane(z, (Y > 0) & (abs(u) < WALL), np.where((abs(u) < 2.0)[..., None], rug, wood), .8)
        z = TOP / Y; u = X * z; beam = (np.nan_to_num(z / 1.6) % 1 < .12); plane(z, (Y < 0) & (abs(u) < WALL), np.where(beam[..., None], [120, 92, 60.], [84, 66, 48.]), .8)
        win = arr(gm("mn_window")); win = win[8:298, 6:126]; hh, ww = win.shape[:2]
        for side in (-1, 1):
            z = side * WALL / X; v = Y * z; m = np.nan_to_num(z + (0 if side < 0 else .4)) % 2.3; inw = (m > .5) & (m < 1.85) & (v > -2.25) & (v < .55); col = np.zeros((H, W, 3)) + np.array([104, 40, 34.]); stripe = np.nan_to_num(z * 9).astype(int) % 2 == 0; col = np.where(stripe[..., None], col * 1.12, col); col = np.where(((v > .62) & (v < .70))[..., None], [150, 116, 66.], col); col = np.where((v > .70)[..., None], [74, 48, 36.], col); col = np.where((v < -2.42)[..., None], [166, 134, 82.], col)
            iu = np.clip(np.nan_to_num((m - .5) / 1.35 * ww), 0, ww - 1).astype(int); iv = np.clip(np.nan_to_num((v + 2.25) / 2.8 * hh), 0, hh - 1).astype(int); wc = win[iv, iu, :3]; glass = (wc.max(-1) < 60); sun = (z > 17) & (side > 0); pane = np.where(sun[..., None], np.array([255, 196, 96.]), np.array([44, 58, 92.])); wc = np.where(glass[..., None], pane, wc * 1.25)
            lit = np.where((inw & glass & sun), 1.9, 1.0); plane(z, (np.sign(X) == side) & (z > 0) & (v > TOP) & (v < FLOOR), np.where(inw[..., None], wc, col), lit)
        # the table: its cloth and places are the ones in the game
        z = TAB / Y; u = X * z; tu = np.clip(np.nan_to_num((u / HW * .5 + .5) * 70 + 73), 73, 143).astype(int); tv = (185 + np.nan_to_num(z * 44) % 34).astype(int); plane(z, (Y > 0) & (abs(u) < HW), f[tv, tu, :3], 1.12); tabz = z
        edge = (Y > 0) & (abs(X * (TAB + .07) / Y) < HW + .012) & ~(abs(u) < HW); z2 = (TAB + .07) / Y; plane(z2, edge, np.zeros((H, W, 3)) + np.array([48, 26, 18.]))
    im = img(out); far = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(far)
    for r, a in ((26, 26), (17, 50), (10, 90), (5, 170)): d.ellipse([VX + 3 - r, VY - 2 - r * .8, VX + 3 + r, VY - 2 + r * .8], fill=(255, 196, 104, a))
    im.alpha_composite(far)
    ch = crop(gm("chair_empty")); foot = figure("footman", "r_south", None) if os.path.exists(os.path.join(R, "assets/raw/cast/footman/r_south.png")) else None; cand = crop(gm("candle")); items = []
    dark = lambda s, z: img(np.dstack([arr(s)[..., :3] * float(np.clip(1.0 - z / 40, .3, 1)), arr(s)[..., 3]]))
    for n in range(26): z = 2.0 + n * .77; items += [(z, "c", -1), (z, "c", 1)]
    for n in range(9): items.append((3.0 + n * 2.3, "l", 0))
    for n in range(6): items += [(6.2 + n * 5, "f", -1), (7.5 + n * 6, "f", 1)]
    for z, k, s in sorted(items, key=lambda q: -q[0]):
        if k == "c": g = up(flip(ch) if s > 0 else ch, F * 1.0 / z / ch.height); put(im, dark(g, z), VX + s * F * .92 / z, VY + F * FLOOR / z)
        if k == "f" and foot: g = up(foot, F * 1.75 / z / foot.height); put(im, dark(g, z), VX + s * F * 2.35 / z, VY + F * FLOOR / z)
        if k == "l": g = up(cand, F * .34 / z / cand.height); put(im, g, VX, VY + F * TAB / z)
    save(im, "rosings_table", 72)


def key_sky(im, lim=150):  # leaves without the sky behind them
    a = arr(im); l = lum(a); a[..., 3] = np.where((l > lim) & (a[..., 2] > a[..., 0] * .72), 0, a[..., 3]); return img(a)

def canopy():  # the great tree before Longbourn, without Longbourn
    return key_sky(cut(op("longbourn_ext"), [(92, 0), (216, 0), (216, 178), (205, 152), (196, 153), (181, 150), (180, 120), (163, 118), (148, 133), (132, 133), (116, 118), (108, 100), (92, 80)]).crop((92, 0, 216, 176)), 138)

@makes
def hs_grove():  # the lane by the parsonage gate in Chapter X: the carriage gone, and the spring come on
    a = arr(op("phaeton")); src = a.copy(); m = Image.new("L", (W, H)); ImageDraw.Draw(m).polygon([(66, 182), (72, 177), (104, 175), (113, 184), (113, 190), (124, 189), (124, 195), (140, 193), (150, 188), (163, 187), (168, 196), (168, 209), (163, 213), (163, 219), (156, 222), (155, 233), (142, 234), (140, 240), (130, 239), (126, 233), (110, 234), (98, 231), (88, 229), (82, 223), (72, 222), (67, 214)], fill=255)
    for y, x in zip(*np.nonzero(np.array(m))):  # the lane goes on where it stood
        k = (x + (y * 7 % 5) - 60) % 88; xs = 170 + (k if k < 44 else 87 - k); a[y, x] = src[min(max(round(y + .2 * (xs - x)), 0), H - 1), xs]
    l = lum(a); gr = (a[..., 1] >= a[..., 0] - 8) & (l > 25) & (l < 190) & (np.arange(H)[:, None] > 118); a[..., 0] = np.where(gr, a[..., 0] * .84, a[..., 0]); a[..., 1] = np.where(gr, a[..., 1] * 1.12, a[..., 1]); a[..., 2] = np.where(gr, a[..., 2] * .8, a[..., 2])
    im = img(a); e = op("longbourn_ext"); can = canopy(); im.alpha_composite(flip(can), (0, 0)); im.alpha_composite(tone(can, .2, (.9, 1.05, .8), 1.05), (106, 0), (0, 14)); save(im, "hs_grove")

def evening(im):  # the little back room with the light gone, and the lamp lit
    a = arr(im); l = lum(a); yy, xx = np.mgrid[0:H, 0:W]; m = Image.new("L", (W, H)); d = ImageDraw.Draw(m)
    for q in GLASS: d.rectangle(q, fill=255)
    out = np.array(m) > 0; bar = (l > 150) & (a[..., 0] > a[..., 1] - 2) & (a[..., 0] > a[..., 2] + 8); g = np.clip(1.25 - np.hypot((xx - 50) / 150, (yy - 150) / 170), .42, 1.12); g = np.floor(g * 14 + ((xx + yy) % 2) * .5) / 14
    a[..., :3] = np.where(out[..., None], np.stack([l * .20 + 6, l * .27 + 12, l * .42 + 24], -1), a[..., :3] * g[..., None] * [1.04, .92, .74]); return img(a)
GLASS = [(0, 41, 11, 72), (14, 42, 31, 73), (34, 46, 50, 75), (0, 75, 12, 101), (15, 74, 31, 101), (34, 76, 50, 101), (0, 108, 12, 135), (15, 108, 32, 135), (35, 108, 49, 134), (0, 139, 12, 164), (15, 138, 32, 164), (35, 137, 46, 150)]
@makes
def hunsford_b():  # the same room, and no glass in it
    im = evening(op("hunsford")); save(im, "hunsford_e"); d = ImageDraw.Draw(im); a = arr(im); r = np.random.default_rng(3)
    for x0, y0, x1, y1 in [(0, 41, 11, 72), (14, 42, 31, 73), (34, 46, 50, 75), (0, 75, 12, 101), (15, 74, 31, 101), (34, 76, 50, 101), (0, 108, 12, 135), (15, 108, 32, 135), (35, 108, 49, 134), (0, 139, 12, 164), (15, 138, 32, 164), (35, 137, 47, 150)]:
        d.rectangle([x0, y0, x1, y1], fill=None); reg = a[y0:y1 + 1, x0:x1 + 1, :3]; d.bitmap((0, 0), Image.new("1", (1, 1)))
        im.paste(img(np.dstack([reg * [.7, .78, .9], np.full(reg.shape[:2], 255)])), (x0, y0))  # the evening, with nothing before it
        for n in range(7):
            side = r.integers(4); u = r.random(); L = r.integers(4, 9); w = r.integers(2, 5)
            if side == 0: q = [(x0 + u * (x1 - x0) - w, y0), (x0 + u * (x1 - x0) + w, y0), (x0 + u * (x1 - x0) + r.integers(-2, 3), y0 + L)]
            elif side == 1: q = [(x0 + u * (x1 - x0) - w, y1), (x0 + u * (x1 - x0) + w, y1), (x0 + u * (x1 - x0) + r.integers(-2, 3), y1 - L)]
            elif side == 2: q = [(x0, y0 + u * (y1 - y0) - w), (x0, y0 + u * (y1 - y0) + w), (x0 + L * .7, y0 + u * (y1 - y0))]
            else: q = [(x1, y0 + u * (y1 - y0) - w), (x1, y0 + u * (y1 - y0) + w), (x1 - L * .7, y0 + u * (y1 - y0))]
            q = [(min(max(a_, x0), x1), min(max(b_, y0), y1)) for a_, b_ in q]; d.polygon(q, fill=(104, 124, 158, 255), outline=(186, 204, 220, 255))
    for n in range(90):  # and all of it on the floor
        x, y = r.integers(6, 104), r.integers(216, 300); w, h = r.integers(1, 6), r.integers(1, 4)
        if im.getpixel((int(x), int(y)))[0] > 40: d.polygon([(x, y), (x + w, y + r.integers(0, 2)), (x + w * .4, y + h)], fill=(214, 230, 228, 255))
    save(im, "hunsford_b")

def panes(sky, elm):  # the window with eight panes, and something behind it. The boxes of the panes
    P = [(x, y, x + 55, y + h) for y, h in ((56, 62), (124, 61), (197, 61), (265, 61)) for x in (53, 109)]; w = op("pn_window"); out = w.copy(); m = Image.new("L", (W, H)); d = ImageDraw.Draw(m); a = arr(w)
    blue = (a[..., 2] > a[..., 0] * 1.35) & (lum(a) < 60); inside = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in P: inside[y0:y1, x0:x1] = True
    inside[:, 106:111] = False
    b = arr(sky); a[..., :3] = np.where((blue & inside)[..., None], b[..., :3], a[..., :3]); return img(a), blue & inside, P

@makes
def i_pane():  # as it is after his first word, after her second speech, and after he has asked her to come away
    sk = op("sash_sky"); bg = img(arr(sk) * [.8, .8, .8, 1]); e = up(op("sash_elm"), .78); bg.alpha_composite(img(arr(e) * [.7, .7, .7, 1]), (44, 84)); im, gl, P = panes(bg, None); d = ImageDraw.Draw(im, "RGBA")
    def crack(d, pts, w=1):
        d.line([(x + 1, y + 1) for x, y in pts], fill=(10, 16, 28, 160), width=1); d.line(pts, fill=(236, 246, 250, 255), width=w)
    star = (134, 82); q = np.random.default_rng(5)
    for k in range(8):
        t = k * .785 + q.random() * .4; L = q.integers(5, 11); crack(d, [star, (star[0] + np.cos(t) * L * .5 + 1, star[1] + np.sin(t) * L * .5), (star[0] + np.cos(t + .15) * L, star[1] + np.sin(t + .15) * L)])
    save(im, "i_pane"); im2 = im.copy(); d = ImageDraw.Draw(im2, "RGBA"); x, y = star; pts = [star]
    while y < 326: x += q.integers(-5, 6); x = min(max(x, 112), 161); y += q.integers(4, 9); pts.append((x, y))
    crack(d, pts)
    for k in range(3, len(pts) - 1, 2):
        px, py = pts[k]; t = q.random() * 6.28; L = q.integers(6, 18); crack(d, [(px, py), (px + np.cos(t) * L * .5, py + np.sin(t) * L * .5 + 1), (px + np.cos(t + .3) * L, py + np.sin(t + .3) * L)])
    a = arr(im2); o = arr(op("pn_window")); wood = ~gl; a[wood] = o[wood]; save(img(a), "i_pane2")
    im3, gl, P = panes(img(arr(bg) * [1.25, 1.25, 1.2, 1]), None); d = ImageDraw.Draw(im3, "RGBA")
    for x0, y0, x1, y1 in P:
        for n in range(13):
            s = q.integers(4); u = q.random(); L = q.integers(5, 17); w = q.integers(3, 9); c = tuple(int(v * b_) for v in (96, 122, 146)) + (225,) if (b_ := q.uniform(.72, 1.22)) else 0; X0, Y0, X1, Y1 = x0, y0, x1 - 2, y1 - 1; ax, ay = X0 + u * (X1 - X0), Y0 + u * (Y1 - Y0)
            t = {0: [(ax - w, Y0), (ax + w, Y0), (ax + 2, Y0 + L)], 1: [(ax - w, Y1), (ax + w, Y1), (ax - 2, Y1 - L)], 2: [(X0, ay - w), (X0, ay + w), (X0 + L, ay)], 3: [(X1, ay - w), (X1, ay + w), (X1 - L, ay)]}[int(s)]
            d.polygon([(min(max(p_, X0), X1), min(max(r_, Y0), Y1)) for p_, r_ in t], fill=c, outline=(224, 238, 244, 255))
    a = arr(im3); a[wood] = o[wood]; save(img(a), "i_pane3")

def hands():  # hers, with the letter
    j = op("i_jletter"); L = [(51, 197), (41, 205), (36, 215), (30, 235), (29, 243), (34, 262), (41, 277), (30, 281), (27, 292), (32, 300), (32, 312), (23, 340), (13, 364), (5, 384), (66, 384), (70, 360), (75, 335), (79, 308), (85, 302), (82, 294), (80, 287), (74, 283), (77, 268), (76, 250), (73, 228), (73, 210), (71, 203), (66, 202), (61, 207), (61, 222), (59, 233), (57, 241), (52, 233), (47, 222), (46, 213), (52, 203)]
    Rr = [(135, 127), (138, 123), (143, 124), (150, 129), (148, 118), (155, 114), (170, 118), (184, 125), (199, 160), (206, 157), (213, 162), (214, 169), (216, 169), (216, 237), (190, 207), (180, 206), (180, 195), (183, 184), (172, 174), (160, 151), (145, 142), (138, 137)]
    return cut(j, L, Rr, [(56, 121), (141, 102), (150, 128), (180, 207), (154, 269), (84, 288), (77, 262), (56, 212), (38, 160)])
@makes
def i_dletter():
    if not os.path.exists(os.path.join(G, "hs_grove.png")): hs_grove()
    g = gm("hs_grove"); g = g.crop((20, 60, 200, 380)).convert("RGB").resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)).quantize(56, dither=Image.Dither.NONE).convert("RGBA"); im = img(arr(g) * [.72, .74, .70, 1]); im.alpha_composite(hands()); save(im, "i_dletter")

def linen(c=(1.12, 1.06, .93), gain=1.38):  # a table-cloth: the lining of the drawer, washed
    k = op("k_drawer").crop((28, 24, 188, 360)); return tone(size(k, W, H), .8, c, gain)
@makes
def i_slip():  # the salt, come back; and what came with it
    im = linen((1.1, .98, .78), 1.25); sh = lambda s, x, y: im.alpha_composite(img(arr(s) * [0, 0, 0, .35]), (x + 4, y + 5)); s = up(crop(op("k_card_1")), 1.7); s = crop(s.rotate(8, expand=True, resample=Image.NEAREST)); sh(s, 24, 150); im.alpha_composite(s, (24, 150))
    b = up(crop(op("sp_salt_0")), 3); sh(b, 70, 74); im.alpha_composite(b, (70, 74)); a = arr(im); yy, xx = np.mgrid[0:H, 0:W]; v = np.clip(1.22 - np.hypot((xx - 110) / 150, (yy - 140) / 190), .3, 1.08); a[..., :3] *= (np.floor(v * 9 + ((xx + yy) % 2) * .5) / 9)[..., None]; save(img(a), "i_slip")
@makes
def i_bread():  # a small hand in a brown sleeve
    im = linen((1.1, 1.05, .9), 1.42); d = crop(gm("so_dish")) ; d = size(d, 150, 150 * d.height / d.width); sh = lambda s, x, y, k=.3: im.alpha_composite(img(arr(s) * [0, 0, 0, k]), (x + 4, y + 6)); sh(d, 20, 140); im.alpha_composite(d, (20, 140))
    pot = crop(op("props_tea_0")); sh(pot, 8, 22); im.alpha_composite(pot, (8, 22)); b = op("s_bread_3"); br = up(crop(b), 2); im2 = Image.new("RGBA", (W, H)); im2.alpha_composite(br, (W - br.width, 84)); sh(im2, 0, 0, .25); im.alpha_composite(im2); save(im, "i_bread")

@makes
def i_sea():  # what Lydia saw. And the yellow house at the corner of it
    def street(top):
        im = Image.new("RGBA", (W, H)); w = gm("se_wall").crop((60, 0, 276, 186)); im.paste(size(w, W, top + 6), (0, 0)); st = gm("se_street"); im.alpha_composite(st.crop((0, 60, W, 60 + H - top)), (0, top)); a = arr(im); k = np.clip((np.arange(H) - top) / 70, 0, 1); k = np.where(np.arange(H) < top, 1, .45 + .55 * k); a[..., :3] *= k[:, None, None]; return img(a)
    f = gm("fi_trout"); dark = lambda s, k=.35: img(arr(s) * [k * .8, k * 1.2, k * 1.25, .8])
    im = street(150); h = gm("se_house"); hh = up(h, .5); put(im, tone(hh, .2, (.8, 1, .9), .9), 112, 156)
    for x, y, s, fl in [(20, 40, .25, 0), (120, 26, .18, 1), (150, 72, .35, 0), (44, 88, .3, 1), (90, 60, .14, 0), (10, 118, .16, 1)]: q = up(f, s); im.alpha_composite(dark(flip(q) if fl else q), (x, y))
    c = cut(op("phaeton"), [(69, 178), (108, 177), (124, 186), (130, 198), (150, 194), (158, 190), (166, 192), (166, 204), (160, 212), (158, 232), (150, 240), (134, 240), (110, 234), (90, 232), (78, 232), (68, 214)]); c = tone(up(crop(c), .62), .5, (.7, 1.05, 1.02), 1.0); im.alpha_composite(img(arr(c) * [0, 0, 0, .4]), (76, 212)); im.alpha_composite(c, (74, 208)); save(im, "i_sea")
    im = street(172); put(im, h, 112, 186); sh = arr(im); yy, xx = np.mgrid[0:H, 0:W]; g = np.clip(1 - np.hypot((xx - 107) / 12, (yy - 176) / 18), 0, 1)[..., None]; sh[..., :3] += g * [60, 44, 10]; save(img(sh), "i_yellow")
@makes
def i_fishes():  # the assembly rooms, afterwards
    im = tone(op("assembly"), .62, (.55, 1.05, 1.08), .95); f = gm("fi_trout"); r = np.random.default_rng(11)
    for n, (x, y, s) in enumerate([(-16, 60, .62), (120, 44, .5), (60, 96, .34), (150, 112, .72), (10, 132, .44), (90, 150, .26), (128, 176, .3), (20, 190, .56), (100, 212, .4), (170, 214, .3)]):
        q = up(f, s); q = flip(q) if n % 3 else q; q = tone(q, .45, (.75, 1.1, 1.1), 1.0); X, Y = x, y; im.alpha_composite(q, (max(0, X), Y), (max(0, -X), 0))
    a = arr(im); yy, xx = np.mgrid[0:H, 0:W]; ray = np.clip(np.sin(xx * .07 + yy * .03) * np.sin(xx * .031 - 1), 0, 1) * np.clip(1 - yy / 260, 0, 1); a[..., :3] += (np.floor(ray * 5 + ((xx + yy) % 2) * .5) * 7)[..., None] * [.7, 1, 1]; d = Image.fromarray(np.clip(a, 0, 255).astype("uint8")); g = ImageDraw.Draw(d)
    for n in range(40): x, y = int(r.integers(0, W)), int(r.integers(0, 270)); g.ellipse([x, y, x + n % 3 + 1, y + n % 3 + 1], outline=(190, 226, 220, 255))
    save(d, "i_fishes")

@makes
def pemberley():  # where the trees cease
    e = op("longbourn_ext"); im = Image.new("RGBA", (W, H)); s = shore("fi_shore"); im.paste(s.crop((0, 0, W, 66)).transpose(Image.FLIP_TOP_BOTTOM), (0, 0)); im.alpha_composite(s, (0, 66)); a = arr(im); src = a[66:186].copy()
    for y in range(186, 250): u = (y - 186) / 64; row = src[int(119 - u * 100)]; a[y] = np.roll(row, int(round(np.sin(y * .9) * (1 + u * 2))), 0) * [.74, .82, .82, 1]
    im = img(a); g = gm("fi_bank"); fr = e.crop((0, 218, W, 384)); fa = arr(fr); top = 20 + (np.sin(np.arange(W) * .06) * 5 + np.sin(np.arange(W) * .21) * 2).astype(int)
    im.alpha_composite(g, (0, 240)); low = e.crop((0, 262, W, 384)); la = arr(low)
    for x in range(W): la[:max(0, 8 + int(np.sin(x * .05) * 4 + np.sin(x * .3) * 2)), x, 3] = 0
    im.alpha_composite(img(la), (0, 262)); can = canopy(); im.alpha_composite(img(arr(can) * [.72, .76, .74, 1]), (102, 0), (0, 0)); im.alpha_composite(img(arr(flip(can)) * [.6, .64, .62, 1]), (0, 0), (62, 22)); save(im, "pemberley")
def paler(a, col=(.98, 1.06, 1.16)):  # green paper turned to a soft blue: another gentleman's house
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; l = lum(a); green = np.clip((g - r + 4) / 12, 0, 1)[..., None]; n = np.stack([l * c + 10 for c in col], -1); a[..., :3] = a[..., :3] * (1 - green) + n * green; return a
@makes
def pem_hall():  # the stairs at Netherfield, by day, and the other way about
    a = arr(flip(op("netherfield_window"))); l = lum(a); blue = np.clip((a[..., 2] - a[..., 0] - 6) / 40, 0, 1)[..., None]; warm = np.stack([l * 2.25 + 14, l * 2.0 + 12, l * 1.55 + 10], -1); day = np.stack([l * 1.9 + 60, l * 1.95 + 64, l * 1.8 + 62], -1); a[..., :3] = warm * (1 - blue) + day * blue; save(img(a), "pem_hall")
@makes
def pem_door():  # a passage, and the breakfast-room door
    g = op("rl_glass"); a = paler(arr(g)); wall = a.copy()
    for x in range(W):  # without the glass
        for y in range(24, 214): wall[y, x] = a[178 + (y - 24) % 28, x % 20]
    im = img(wall); d = crop(gm("pr_door")); im.alpha_composite(img(arr(d) * [.86, .84, .9, 1]), (44, 28)); fl = arr(im); fl[284:, :, :3] = a[252:352, :, :3] * .9; save(img(fl), "pem_door")
@makes
def pem_breakfast():  # the same door, open for a moment
    if not os.path.exists(os.path.join(G, "pem_door.png")): pem_door()
    im = gm("pem_door"); b = paler(arr(op("longbourn_breakfast")), (1.2, 1.14, .92)); b[..., :3] = b[..., :3] * 1.12 + 10; room = img(b); lady = up(figure("jane", "r_south", None), 78 / 60); lady = up(figure("jane", "r_south", None), 82 / figure("jane", "r_south", None).height); under = room.copy(); put(room, lady, 122, 214)
    tab = cut(under, [(28, 196), (50, 193), (90, 190), (130, 196), (206, 244), (204, 262), (150, 280), (110, 262), (60, 230), (26, 206)]); room.alpha_composite(tab); x0, x1, y0, y1 = 57, 160, 44, 284; hole = room.crop((60, 76, 60 + x1 - x0, 76 + y1 - y0)); im.paste(hole, (x0, y0)); d = ImageDraw.Draw(im); d.rectangle([x0 - 1, y0 - 1, x1, y1], outline=(24, 14, 10, 255)); save(im, "pem_breakfast")
@makes
def i_gallery():
    a = paler(arr(op("rl_glass"))); im = img(a); bg = Image.new("RGBA", (142, 138), (44, 34, 28, 255)); q = arr(bg); yy, xx = np.mgrid[0:138, 0:142]; k = np.clip(1.5 - np.hypot(xx - 60, yy - 50) / 75, .5, 1.5); q[..., :3] *= (np.floor(k * 8 + ((xx + yy) % 2) * .5) / 8)[..., None]; bg = img(q); p = op("v_DARCY_smile").resize((128, 128), Image.NEAREST); bg.alpha_composite(tone(p, .18, (1.12, 1.0, .8), .98), (7, 10)); im.paste(bg, (36, 58)); save(im, "i_gallery")
@makes
def pem_music():  # the blue drawing-room, in gold
    a = arr(flip(op("netherfield_drawing"))); l = lum(a); blue = np.clip((a[..., 2] - a[..., 0] + 2) / 22, 0, 1)[..., None]; n = np.stack([l * 1.36 + 10, l * 1.12 + 8, l * .66 + 6], -1); a[..., :3] = a[..., :3] * (1 - blue) + n * blue; save(img(a), "pem_music")
    m = arr(op("i_mary")); sk = m[150, 126, :3].copy()  # it is not Mary: no spectacles
    for x in range(124, 134):
        for y in range(142, 149):
            if lum(m[y, x]) < 120: m[y, x, :3] = sk
    l = lum(m); wm = Image.new("L", (W, H)); ImageDraw.Draw(wm).polygon(LADY, fill=255); dress = (np.array(wm) > 0) & (np.abs(m[..., 0] - m[..., 2]) < 46) & (m[..., 0] - m[..., 1] < 14) & (np.arange(H)[:, None] > 158); v = l * 1.55 + 14; m[..., :3] = np.where(dress[..., None], np.stack([v, v * .97, v * .88], -1), m[..., :3])
    green = (m[..., 1] > m[..., 0] + 1) & (np.arange(H)[:, None] > 246) & (np.arange(W)[None, :] < 62); m[..., 3] = np.where(green, 0, m[..., 3]); who = cut(img(m), PIANO, [(84, 140), (89, 140), (91, 162), (84, 160)])
    for src, box, n in (("pem_music", (34, 0), "i_music"), ("rosings_room", (70, 14), "i_music_r")):  # she plays, and the room is behind her
        bg = arr(size(gm(src).crop((box[0], box[1], box[0] + 144, box[1] + 256)), W, H)); yy, xx = np.mgrid[0:H, 0:W]; bg[..., :3] *= .80; sh = np.clip(1.1 - np.hypot((xx - 96) / 120, (yy - 318) / 46), 0, .5); bg[..., :3] *= (1 - np.floor(sh * 8 + ((xx + yy) % 2) * .5) / 8)[..., None]; im = img(bg); im.alpha_composite(who); save(im, n)
PIANO = [(0, 181), (36, 165), (39, 160), (43, 160), (44, 160), (72, 147), (76, 152), (84, 153), (90, 162), (94, 167), (105, 174), (117, 174), (125, 170), (130, 163), (133, 162), (123, 160), (118, 150), (116, 140), (113, 135), (113, 128), (122, 123), (135, 122), (147, 124), (153, 130), (152, 140), (147, 150), (146, 156), (148, 158), (155, 166), (160, 172), (161, 185), (158, 196), (161, 202), (168, 220), (171, 232), (182, 234), (183, 240), (180, 246), (182, 293), (176, 294), (175, 262), (172, 268), (170, 280), (171, 334), (164, 335), (163, 280), (149, 279), (149, 291), (145, 291), (143, 279), (139, 279), (144, 290), (140, 305), (137, 312), (131, 318), (131, 331), (125, 331), (125, 322), (118, 320), (110, 323), (104, 325), (96, 321), (92, 316), (84, 313), (76, 312), (71, 306), (76, 300), (80, 290), (80, 270), (84, 250), (90, 235), (86, 240), (72, 257), (70, 259), (69, 330), (68, 338), (72, 344), (70, 350), (64, 349), (62, 343), (61, 330), (60, 262), (57, 254), (57, 290), (59, 297), (57, 307), (47, 306), (47, 298), (51, 292), (33, 252), (32, 250), (0, 247)]
LADY = [(90, 162), (105, 174), (117, 174), (133, 162), (155, 166), (160, 172), (171, 232), (168, 256), (125, 262), (130, 330), (76, 314), (80, 270), (90, 235), (124, 220), (100, 218), (98, 207), (126, 207), (128, 186), (100, 184), (86, 168)]
@makes
def i_smile():  # seen across a room
    p = up(op("v_DARCY_smile"), 2).crop((20, 0, 236, 256))
    for src, box, n in (("rosings_room", (90, 40), "i_smile"), ("pem_music", (60, 30), "i_smile2")):
        bg = arr(size(gm(src).crop((box[0], box[1], box[0] + 108, box[1] + 192)), W, H)); bg[..., :3] *= .62; im = img(bg); im.alpha_composite(tone(p, .12, (1.1, 1.0, .84), .98), (0, 44)); save(im, n)

@makes
def i_fly():  # the long windows
    s = shore("mn_lake"); b = Image.new("RGBA", (W, H)); b.paste(s.crop((0, 0, W, 75)).transpose(Image.FLIP_TOP_BOTTOM), (0, 0)); b.alpha_composite(s, (0, 75)); b.alpha_composite(size(s.crop((0, 66, W, 120)), W, 110), (0, 141)); a = arr(b); gr = arr(size(op("longbourn_ext").crop((40, 290, 216, 360)), W, 140)); a[250:384] = gr[:134]; a[..., :3] = a[..., :3] * 1.18 + 12; im, gl, P = panes(img(a), None); q = arr(im); w = ~gl; l = lum(q)[..., None]; q[..., :3] = np.where(w[..., None], np.clip(l * [1.75, 1.66, 1.42] + 16, 0, 255), q[..., :3]); save(img(q), "i_fly")

@makes
def i_lake():  # from her ladyship's window
    s = shore("mn_lake"); b = Image.new("RGBA", (W, H)); b.paste(s.crop((0, 0, W, 75)).transpose(Image.FLIP_TOP_BOTTOM), (0, 32)); b.alpha_composite(s, (0, 107)); m = s.transpose(Image.FLIP_TOP_BOTTOM); wa = arr(m)
    for y in range(120): wa[y] = np.roll(wa[y], int(round(np.sin(y * .8) * (1 + y / 40))), 0) * [.70, .82, .84, 1]
    b.alpha_composite(img(wa), (0, 226)); im, gl, P = panes(b, None); q = arr(im); w = ~gl; l = lum(q); q[..., :3] = np.where(w[..., None], np.clip(l[..., None] * [1.62, 1.46, 1.12] + 12, 0, 255), q[..., :3])
    xx = np.arange(W)[None, :]; cur = w & ((xx < 34) | (xx > 182)) & (np.arange(H)[:, None] < 356); q[..., :3] = np.where(cur[..., None], np.clip(l[..., None] * [1.25, .36, .33] + 6, 0, 255), q[..., :3]); save(img(q), "i_lake")

PAPER = [(56, 121), (141, 102), (180, 207), (154, 269), (84, 288), (77, 262), (56, 212), (38, 160)]
def plan_lines():  # the ground floor, as it lies on the paper: x across it and y down it, from 0 to 1
    a, b, c = np.array([57., 126]), np.array([140., 107]), np.array([88., 280]); return lambda x, y: tuple(a + (b - a) * x + (c - a) * y + np.array([13., 0]) * y * 0)
@makes
def i_plan():
    if not os.path.exists(os.path.join(G, "i_dletter.png")): i_dletter()
    im = gm("i_dletter"); a = arr(im); m = Image.new("L", im.size); ImageDraw.Draw(m).polygon(PAPER, fill=255); inn = np.array(m) > 0; l = lum(a); pale = (l > 170) & inn; dark = inn & (l < 150)
    for _ in range(14):  # the writing sinks in
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): nb = np.roll(a, (dy, dx), (0, 1)); ok = np.roll(pale, (dy, dx), (0, 1)) & dark & ~pale; a[ok] = nb[ok]; pale = pale | ok
    skin = arr(gm("i_dletter")); hnd = np.array(hands_only()) > 0; a[hnd] = skin[hnd]; blank = img(a); save(blank, "i_back"); P = plan_lines(); ink = (62, 44, 36, 255)
    def draw(im, deep):
        d = ImageDraw.Draw(im); L = lambda *q, w=1: d.line([P(x, y) for x, y in q], fill=ink, width=w); R4 = lambda x0, y0, x1, y1, w=1: L((x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0), w=w)
        R4(.10, .14, .92, .86, 2); L((.38, .14), (.38, .32)); L((.38, .38), (.38, .62)); L((.38, .68), (.38, .86)); L((.66, .14), (.66, .24)); L((.66, .30), (.66, .54)); L((.10, .40), (.22, .40)); L((.28, .40), (.38, .40)); L((.66, .42), (.76, .42)); L((.82, .42), (.92, .42)); L((.10, .64), (.20, .64)); L((.26, .64), (.38, .64)); L((.38, .30), (.48, .30)); L((.55, .30), (.66, .30))
        for x in (.16, .23, .30, .46, .53, .60, .72, .79, .86): L((x, .125), (x + .03, .125), w=1); L((x, .875), (x + .03, .875), w=1)
        for k in range(5): L((.42, .72 + k * .025), (.52, .72 + k * .025))  # the honest stairs
        x0, y0, x1, y1 = .66, .54, .92, .86  # and the room
        n = 9 if deep else 7
        for k in range(n):
            u = 1 - .80 ** k; X0, Y0, X1, Y1 = x0 + (x1 - x0) * u * .62, y0 + (y1 - y0) * u * .30, x1 - (x1 - x0) * u * .34, y1 - (y1 - y0) * u * .66; q = [P(X0, Y0), P(X1, Y0), P(X1, Y1), P(X0, Y1)]; s = int(236 - k * (24 if deep else 20)); d.polygon(q, fill=(s, int(s * .90), int(s * .76), 255), outline=ink)
        return P(.81, .64)
    pl = blank.copy(); draw(pl, 0); a = arr(pl); a[hnd] = skin[hnd]; save(img(a), "i_plan")
def hands_only():
    m = Image.new("L", (W, H)); d = ImageDraw.Draw(m)
    for q in [[(72, 196), (66, 199), (61, 207), (61, 222), (59, 233), (57, 241), (52, 233), (47, 222), (46, 213), (52, 203), (51, 197), (41, 205), (29, 243), (41, 277), (74, 283), (77, 268), (76, 250), (73, 228), (73, 210)], [(135, 127), (138, 123), (143, 124), (150, 129), (148, 118), (155, 114), (170, 118), (184, 125), (199, 160), (180, 195), (183, 184), (172, 174), (160, 151), (145, 142), (138, 137)]]: d.polygon(q, fill=255)
    return m
@makes
def things():  # what is moved about in the scenes, and what is kept
    h = tone(crop(gm("mn_hand")), 0, (1, 1, 1)); a = arr(h); blue = (a[..., 2] > a[..., 0] + 4); l = lum(a); a[..., :3] = np.where(blue[..., None], np.stack([l * 1.5 + 4, l * 1.12 + 2, l * .86], -1), a[..., :3]); save(img(a).transpose(Image.ROTATE_90), "lb_hand")
    for w, n in (("gent2", "pw_uncle"), ("lady2", "pw_aunt"), ("darcy", "pw_darcy")): save(figure(w, "r_south", None), n)
    ht = gm("fi_hat").crop((17, 0, 80, 50)); save(size(ht, 21, 16), "pw_hat"); save(shore("fi_shore"), "pw_shore")
    def keep(s, n): c = Image.new("RGBA", (104, 104)); k = min(88 / s.width, 80 / s.height); s = up(s, k) if k < 1 else s; c.alpha_composite(s, ((104 - s.width) // 2, (104 - s.height) // 2)); save(c, n)
    s = arr(gm("mn_slip")); hh, ww = s.shape[:2]; f = Image.new("RGBA", (ww, hh + 12)); half = img(s).crop((0, 0, ww, hh)); f.alpha_composite(half, (0, 6)); f = f.resize((ww, hh + 12)); q = arr(f)
    for k, (x0, x1, g, sk) in enumerate([(0, 24, .86, -4), (24, 47, 1.0, 3), (47, 70, .80, -4)]):
        for x in range(x0, x1): d_ = round((x - x0) / (x1 - x0) * sk + (0 if k == 0 else -4 if k == 1 else -1)); q[:, x, :3] *= g; q[:, x] = np.roll(q[:, x], d_, 0)
    keep(img(q), "k_manners")
    g = up(op("sash_sky").crop((40, 40, 84, 84)), 2); sh = cut(tone(g, .3, (.9, 1.05, 1.2), .92, 8), [(14, 84), (30, 40), (44, 6), (52, 2), (56, 30), (70, 62), (74, 74), (46, 70), (30, 82)]); d = ImageDraw.Draw(sh); d.line([(14, 84), (30, 40), (44, 6), (52, 2)], fill=(240, 250, 252, 255), width=2); d.line([(52, 2), (56, 30), (70, 62), (74, 74), (46, 70), (30, 82), (14, 84)], fill=(38, 54, 70, 255), width=2); d.line([(34, 50), (48, 18)], fill=(214, 234, 240, 255)); keep(crop(sh), "k_pane")
    s = gm("mn_slip").copy(); d = ImageDraw.Draw(s); K = (58, 42, 36, 255); d.ellipse([13, 18, 27, 32], outline=K, width=2); d.ellipse([18, 23, 22, 27], outline=K); d.line([(27, 25), (56, 24)], fill=K, width=2); d.line([(48, 25), (48, 33)], fill=K, width=2); d.line([(53, 25), (53, 31)], fill=K, width=2); d.line([(30, 23), (30, 28)], fill=K); d.line([(33, 23), (33, 28)], fill=K); keep(s, "k_plan")
    keep(up(crop(op("gr_bell")), 1.6), "k_sea"); keep(gm("fi_hat"), "k_fishing")

@makes
def faces():  # nobody new was painted: portraits which were not chosen, a little altered
    FACE = {"ANNE": [(34, 40), (68, 40), (76, 62), (80, 76), (80, 95), (36, 95)], "GEORG": [(37, 44), (66, 44), (73, 62), (77, 74), (77, 90), (37, 90)], "REYN": [(36, 38), (70, 38), (80, 60), (80, 84), (72, 90), (36, 84)], "GARD": [(28, 30), (72, 30), (76, 44), (80, 60), (78, 74), (66, 84), (28, 80)]}
    SOFT = {"ANNE": {"open": "teeth", "round": "teeth"}, "GEORG": {"open": "teeth"}}  # the one speaks in an undertone and the other is shy
    def strip(im, n):  # the portrait, then the five mouths (tools/gen_visemes2.py)
        o = Image.new("RGBA", (768, 128)); o.paste(im, (0, 0)); m = Image.new("L", (128, 128)); ImageDraw.Draw(m).polygon(FACE[n], fill=255)  # only the face is taken from them: the cap, the coat and the dress keep still
        for k, v in enumerate(("rest", "open", "round", "teeth", "smile")):
            f = os.path.join(R, "assets/raw/art", f"v_{n}_{SOFT.get(n, {}).get(v, v)}.png"); q = im.copy()
            if os.path.exists(f): q.paste(Image.open(f).convert("RGBA").resize((128, 128), Image.NEAREST), (0, 0), m)
            o.paste(q, (128 * (k + 1), 0))
        o.save(os.path.join(R, "game/assets/port", n + ".png"), optimize=True); print(n)
    def hair(im, col, gain=1.0, k=.9, below=None):  # the yellow of it
        a = arr(im); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (r - b > 62) & (g > b * 1.18) & (r - g < 70); m &= (np.arange(128)[:, None] < (below or 86)); f = Image.new("L", (128, 128)); ImageDraw.Draw(f).polygon([(40, 34), (44, 28), (54, 28), (56, 40), (72, 42), (71, 60), (77, 64), (78, 86), (56, 86), (44, 76), (37, 56), (37, 44)], fill=255); m &= (r - b > r * .44) & (np.array(f) == 0); l = lum(a); s = np.clip(m * k, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - s) + np.stack([l * c * gain for c in col], -1) * s; return img(a)
    g = op("p_JANE_1"); strip(hair(g, (.62, .46, .38), .8), "GEORG"); n = op("p_JANE_3"); a = hair(n, (.98, .90, .78), .95); strip(img(arr(a) * [.93, .95, .97, 1]), "ANNE")
    r = arr(op("p_MRSB_3")); l = lum(r); vio = np.clip((r[..., 2] - r[..., 1] - 6) / 20, 0, 1)[..., None]; r[..., :3] = r[..., :3] * (1 - vio) + np.stack([l * .46, l * .50, l * .56], -1) * vio; strip(img(r), "REYN"); strip(op("mcp_attorney_3"), "GARD")

if __name__ == "__main__":
    for n, f in MAKE.items():
        if len(sys.argv) < 2 or n in sys.argv[1:]: f()
