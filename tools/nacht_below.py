#!/usr/bin/env python3
"""What the last three chapters of Nacht are made of, out of pictures the project has:
 n_smile   Mr. Darcy's smile, which is not left off where a smile is: four stages of it, each with the teeth together and a little apart
 n_boards  a floor, seen from under it: the boards, and (n_gaps) the light that comes between them
 n_below   the breakfast-table at Longbourn from underneath, with nobody under it but whoever is looking"""
import math, os, random
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(R, "game/assets/nacht")

def smile():
    strip = Image.open(os.path.join(R, "game/assets/port/DARCY.png")).convert("RGBA"); base = strip.crop((640, 0, 768, 128)); out = Image.new("RGBA", (128 * 2, 128 * 4))
    INK, LIP, WHITE, GREY, GAP = (18, 10, 10), (110, 66, 52), (246, 246, 240), (196, 198, 192), (44, 30, 32); SK = [(142, 92, 70), (174, 114, 90), (203, 148, 118)]
    for st, end in enumerate((65, 70, 75, 81)):
        for apart in (0, 1):
            im = base.copy(); p = im.load(); put = lambda x, y, c: p[x, y][3] > 200 and im.putpixel((x, y), c + (255,))
            for x in range(55, end + 1):
                u = (x - 58) / 17; top = 65.4 - (10.4 * u ** 1.55 if u > 0 else 0); k = 1 - max(0, (x - end + 7) / 7) ** 1.6; th = (3.4 + st * .45 + apart * 1.6) * max(0, k); a, b = int(round(top)), int(round(top + th))
                if x < 58: a, b = 65, max(69, int(round(69 + apart)))
                put(x, a - 2, SK[1] if x > 58 else SK[2]); put(x, a - 1, LIP if x > 57 else (92, 52, 42)); put(x, a, INK)
                for y in range(a + 1, b):
                    mid = y == a + 1 + (b - a - 1) // 2; edge = (x + (y > a + 1 + (b - a) // 2) * 1) % 3 == 0
                    put(x, y, (52, 14, 20) if apart and mid else GREY if mid or edge else WHITE)
                put(x, b, INK); put(x, b + 1, LIP if x % 5 else SK[1]); put(x, b + 2, SK[1]); put(x, b + 3, SK[2] if x < 73 else SK[1])
            for i in range(3 + st * 2):                                                    # what it does to the rest of the cheek
                x, y = end - 2 + i // 2, int(65.4 - 10.4 * max(0, (end - 58) / 17) ** 1.55) - 4 - i + 2
                if 0 < y < 128: put(min(82, x), y, SK[0]); put(min(82, x) - 1, y, SK[1])
            for q in range(1, 3 + st):                                                     # and folds, before the end of it
                x = 58 + q * (end - 58) // (3 + st); y = int(65.4 - 10.4 * max(0, (x - 58) / 17) ** 1.55) - 3
                for j in range(2 + st // 2): put(x - j // 2, y - j, SK[1])
            if st > 1:
                for x in range(41, 46): put(x, 65 - (45 - x) // 2, INK); put(x, 66 - (45 - x) // 2, WHITE if x % 2 else GREY); put(x, 67 - (45 - x) // 3, WHITE); put(x, 68 - (45 - x) // 3, INK)
            out.paste(im, (apart * 128, st * 128))
    out.save(os.path.join(O, "n_smile.png"), optimize=True)

ROWS = [0, 23, 49, 71, 98, 121, 148, 172, 197, 221, 247, 270, 296]                         # where one board leaves off
def boards(w=216, h=296):
    random.seed(23); T = np.array([(12, 9, 9), (22, 16, 14), (32, 24, 19), (43, 32, 25), (56, 42, 31), (72, 54, 38)], float); lv = np.zeros((h, w)); gap = np.zeros((h, w, 4), "uint8")
    for r in range(len(ROWS) - 1):
        a, b = ROWS[r], ROWS[r + 1]; tone = random.uniform(1.5, 2.7); lines = [(random.uniform(a + 2, b - 2), random.uniform(.2, 1), random.uniform(0, 7), random.uniform(.6, 2.2), random.randrange(-40, w), random.randrange(50, 210)) for _ in range((b - a) // 2)]
        knots = [(random.uniform(10, w - 10), random.uniform(a + 6, b - 6), random.uniform(1.6, 3)) for _ in range(random.choice((0, 1, 1, 2)))]
        for y in range(a, b):
            for x in range(w):
                v = tone + .35 * math.sin(x * .021 + r * 1.7)
                for (ky, d, ph, am, x0, ln) in lines:
                    if x0 <= x <= x0 + ln:
                        yy = ky + am * math.sin(x * .024 + ph)
                        for (kx, kk, kr) in knots: yy += (kr + 2.2) * math.copysign(1, ky - kk) * math.exp(-((x - kx) / 13) ** 2) * math.exp(-abs(ky - kk) / 5)
                        if abs(y - yy) < .5: v -= .9 * d
                        elif abs(y - yy - 1) < .5: v += .4 * d
                for (kx, kk, kr) in knots:
                    q = math.hypot((x - kx) / 1.7, y - kk); v += -1.7 if q < kr * .55 else .5 if q < kr * .9 else -1.1 if q < kr * 1.25 else 0
                if y - a < 1 or b - y <= 1: v = 0
                elif y - a < 2: v += 1.2                                                    # the arris of it takes what light there is
                lv[y, x] = v
        for nx in (31, 185):                                                               # the points of the nails, where they have come through to the joist
            for q, (dx, dy) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))): lv[a + 8 + dy, nx + dx] = 5 if q == 0 else 3
        if r:
            for x in range(w): wd = 1 + (random.random() < .16) + (math.sin(x * .05 + r) > .75); gap[a - 1:a - 1 + wd, x] = (255, 255, 255, 255)
    for x0 in (22, 176):                                                                   # two joists
        for x in range(x0, x0 + 20):
            for y in range(h): u = (x - x0) / 19; lv[y, x] = (2.5 + .3 * math.sin(y * .05 + x0) - 2.4 * abs(u - .3)) if 0 < x - x0 < 19 else 0; lv[y, x] -= .8 if (y + int(3 * math.sin(x * .8 + x0))) % 17 == 0 else 0; gap[y, x] = 0
        lv[:, x0 + 20:x0 + 25] -= .8
    lv = np.clip(np.rint(lv), 0, 5).astype(int); Image.fromarray(T[lv].astype("uint8")).save(os.path.join(O, "n_boards.png"), optimize=True); Image.fromarray(gap).save(os.path.join(O, "n_gaps.png"), optimize=True)

def below():
    """Whoever is under it now is looking, so nobody is seen there. What was behind the gentleman is filled from what is beside him, a piece at a time; then the chair is put back"""
    im = Image.open(os.path.join(O, "n_under.png")).convert("RGB"); A = np.asarray(im).astype(int).copy(); F = np.zeros(A.shape[:2], bool); from PIL import ImageDraw
    m = Image.new("L", (216, 384), 0); ImageDraw.Draw(m).polygon([(86, 114), (152, 114), (152, 124), (149, 148), (151, 216), (138, 221), (121, 236), (92, 244), (80, 236), (88, 220), (95, 205), (93, 170), (86, 140)], fill=255); F = np.asarray(m) > 0
    y, x = np.mgrid[0:384, 0:216]; wall = np.array([(24, 19, 20), (30, 24, 24), (36, 29, 27), (43, 35, 32)]); floor = np.array([(34, 32, 29), (41, 38, 33), (48, 45, 38)]); rng = np.random.RandomState(5)
    for yy, xx in zip(*np.nonzero(F)):
        if yy < 196:                                                                       # the wainscot at the far side of the room, a long way from the candle
            c = (xx - 60) % 27; q = 118 < yy < 122 or 176 < yy < 179; v = 3 if c == 4 or c == 24 and not q else 0 if c in (5, 23) else 2 if 5 < c < 23 and not q else 1; v = 0 if yy > 190 or yy < 120 else v; A[yy, xx] = wall[v]
        else: A[yy, xx] = floor[(1 if (xx * 3 + yy * 7) % 11 else 2) if yy > 206 else 0]
    im = Image.fromarray(A.clip(0, 255).astype("uint8")); im.save(os.path.join(O, "n_below.png"), optimize=True)

WITH = [(76, 92, .52, 'MRB'), (143, 94, .52, 'LONG'), (68, 160, .44, 'SIRW'), (154, 160, .46, 'MISSB'), (98, 82, .34, 'COLLINS'), (122, 84, .34, 'MRSB'), (110, 74, .27, 'LOUISA')]   # who has come with her, in the order they are seen; every one of them different, and every one of them somebody
def company():
    """She has not come by herself. They are behind her, in the water: upon the glass only, and nowhere upon her"""
    img = lambda n: np.asarray(Image.open(os.path.join(R, "game/assets/img", n + ".png")).convert("RGB")).astype(int); L, B = img("pem_lady"), img("pem_window"); from scipy import ndimage as nd
    her = nd.binary_fill_holes(nd.binary_closing(np.abs(L - B).sum(2) > 40, iterations=1)); lab, n = nd.label(nd.binary_opening(her, iterations=1)); her = lab == 1 + int(np.argmax([(lab == i).sum() for i in range(1, n + 1)])); her[:101] = False; her = nd.binary_dilation(her, iterations=1); glass = np.zeros(her.shape, bool)
    for x0, y0, x1, y1 in ((53, 57, 108, 118), (112, 57, 165, 118), (53, 124, 108, 186), (112, 124, 165, 186), (56, 198, 108, 260), (114, 198, 164, 260)): glass[y0:y1, x0:x1] = True
    out = np.zeros((136, 216 * 7, 4), "uint8")   # each upon a sheet by itself: from the top of the window to the cross-bar, less fifty
    for i, (cx, cy, k, who) in enumerate(WITH):
        p = Image.open(os.path.join(R, "game/assets/port", who + ".png")).convert("RGBA").crop((0, 0, 128, 128)); p = p.transpose(Image.FLIP_LEFT_RIGHT) if cx > 108 else p
        h = np.asarray(p.resize((round(128 * k),) * 2, Image.LANCZOS)).astype(int); n = h.shape[0]; body = h[..., 3] > 120; rim = body & ~np.roll(body, 1, 0)
        for y in range(n):                                                                 # only the outline of each: they have their backs to the light, and nothing can be seen of their faces
            for x in range(n):
                X, Y = cx - n // 2 + x, cy - n // 2 + y
                if not body[y, x] or not (0 <= X < 216 and 0 <= Y < 384) or her[Y, X] or not glass[Y, X] or not 50 <= Y < 186 or i not in (2, 3) and Y > 118: continue
                g = 1 + i * .06; out[Y - 50, X + 216 * i] = (*((int(70 * g), int(150 * g), int(140 * g)) if rim[y, x] else (int(12 * g), int(38 * g), int(42 * g))), 255)
    Image.fromarray(out).save(os.path.join(O, "n_company.png"), optimize=True)

def make(): smile(); boards(); below(); company()
if __name__ == "__main__": make()
