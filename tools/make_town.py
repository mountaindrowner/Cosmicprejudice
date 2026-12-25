"""Meryton, for The Needle: every street of it, the houses standing up and looking south, to the same measure as the people who walk there.
nd_town: the town by day. nd_town_lit: its windows, when the light fails. nd_narrow: a house which was not there on Monday. nd_stall: a stall across the way.
   python3 tools/make_town.py"""
import numpy as np, random
from PIL import Image
OUT = 'game/assets/img/'
SX, SY = [52, 164, 276, 388], [134, 252, 370, 488, 606]; HW = 17           # the middles of the streets, and half their width (needle.js has the same)
WW, WH = 440, 660; R = random.Random(1811); NR = np.random.RandomState(1811)
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
INKC = hx('15131a')
class Pic:
    def __init__(s, w, h, clear=False): s.w, s.h = w, h; s.p = np.zeros((h, w, 3)); s.a = np.zeros((h, w)) if clear else np.ones((h, w)); s.lit = np.zeros((h, w, 4))
    def rect(s, x, y, w, h, c, a=1):
        x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + w), min(s.h, y + h)
        if x1 <= x0 or y1 <= y0: return
        c = hx(c) if isinstance(c, str) else c; s.p[y0:y1, x0:x1] = s.p[y0:y1, x0:x1] * (1 - a) + c * a; s.a[y0:y1, x0:x1] = np.maximum(s.a[y0:y1, x0:x1], a if a == 1 else 0)
    def dot(s, x, y, c, a=1): s.rect(int(x), int(y), 1, 1, c, a)
    def dark(s, x, y, w, h, f):
        x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + w), min(s.h, y + h)
        if x1 > x0 and y1 > y0: s.p[y0:y1, x0:x1] = s.p[y0:y1, x0:x1] * f + np.array([4, 5, 12]) * (1 - f)
    def line(s, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) or 1
        for i in range(n + 1): s.dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)
    def save(s, n): Image.fromarray(np.dstack([s.p.clip(0, 255), s.a * 255]).astype('uint8'), 'RGBA').save(OUT + n + '.png', optimize=True)
def mix(a, b, k): return hx(a) * (1 - k) + hx(b) * k
# ---------- the ground ----------
def cobbles(P, x0, y0, w, h, along):
    base = ['5a5650', '666058', '4e4b48', '706a60', '625a50', '58564f']
    y = y0; r = 0
    while y < y0 + h:
        sh = 4 if (r % 3) else 5; x = x0 - R.randint(0, 6)
        while x < x0 + w:
            sw = R.randint(5, 9); c = hx(R.choice(base)) * R.uniform(.88, 1.12)
            if R.random() < .06: c = hx('6e5a48')
            for j in range(sh):
                for i in range(sw):
                    X, Y = x + i, y + j
                    if not (x0 <= X < x0 + w and y0 <= Y < y0 + h): continue
                    if j == sh - 1 or i == sw - 1: k = c * .52
                    elif j == 0: k = c * 1.22
                    elif i == 0: k = c * 1.1
                    else: k = c * (1 + (R.random() - .5) * .08)
                    P.p[Y, X] = k
            x += sw
        y += sh; r += 1
def flags(P, x0, y0, w, h):
    P.rect(x0, y0, w, h, '8a8272')
    if w > h:
        x = x0
        while x < x0 + w: n = min(R.randint(8, 14), x0 + w - x); P.rect(x, y0, n - 1, h - 1, hx('918978') * R.uniform(.9, 1.1)); P.rect(x, y0, n - 1, 1, 'aaa28e'); x += n
        P.rect(x0, y0 + h - 1, w, 1, '37332f')
    else:
        y = y0
        while y < y0 + h: n = min(R.randint(7, 12), y0 + h - y); P.rect(x0, y, w - 1, n - 1, hx('918978') * R.uniform(.9, 1.1)); P.rect(x0, y, w - 1, 1, 'aaa28e'); y += n
def grass(P, x0, y0, w, h):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            v = .5 + .5 * np.sin(x * .31 + y * .17) * np.sin(y * .23 - x * .11); c = mix('45512f', '5e6b3c', v) * (1 + (R.random() - .5) * .16); P.dot(x, y, c)
            if R.random() < .035: P.dot(x, y, '7f8a50')
def tree(P, cx, cy, r, cols=('1c2820', '2b3c2a', '3f5635', '587346', '7d9458'), trunk=True):
    if trunk: P.rect(cx - 1, cy + r - 2, 3, 6, '33261c'); P.rect(cx - 1, cy + r - 2, 1, 6, '5a4632')
    blobs = [(cx + R.uniform(-.6, .6) * r, cy + R.uniform(-.55, .5) * r, r * R.uniform(.36, .58)) for _ in range(11)] + [(cx, cy, r * .72)]
    y0, y1 = int(cy - r * 1.3), int(cy + r * 1.3)
    for y in range(y0, y1):
        for x in range(int(cx - r * 1.3), int(cx + r * 1.3)):
            best = -9
            for bx, by, br in blobs:
                d = ((x - bx) ** 2 + (y - by) ** 2) / br ** 2
                if d < 1: z = np.sqrt(1 - d); l = (-(x - bx) * .5 - (y - by) * .68) / br + z * .5; best = max(best, l - .12 * (y - cy) / r)
            if best > -9: k = int(np.clip((best + .62) * 3.1 + (R.random() - .5) * 1.1, 0, 4)); P.rect(x, y, 1, 1, cols[k])
            elif any((x - bx) ** 2 + (y - by) ** 2 < (br + 1) ** 2 for bx, by, br in blobs): P.rect(x, y, 1, 1, '10160f')
# ---------- the houses. x, y: the foot of the wall on the left ----------
SLATE = ['3b444a', '46525a', '54626a', '65757c']; TILE = ['5c3a2a', '6e4733', '83573d', '9a6b4a']; MOSS = '5d6a48'
def roof(P, x, y, w, h, cols, over=2, hip=False):               # y: its lowest line
    for j in range(h):
        inset = int((h - 1 - j) * .45) if hip else 0; yy = y - h + j; xx0, xx1 = x - over + inset, x + w + over - inset
        row = j // 3
        for X in range(xx0, xx1):
            c = hx(cols[1 + (R.random() < .5)]) * (.84 + .3 * (1 - j / h)); t = (X + (row % 2) * 2) % 4
            if j % 3 == 2: c = hx(cols[0]) * .8
            elif t == 0: c = c * .8
            elif j % 3 == 0: c = c * 1.14
            if R.random() < .012: c = hx(MOSS)
            P.rect(X, yy, 1, 1, c)
        P.rect(xx0 - 1, yy, 1, 1, INKC); P.rect(xx1, yy, 1, 1, INKC)
    i = int((h - 1) * .45) if hip else 0
    P.rect(x - over + i, y - h - 1, w + 2 * over - 2 * i, 1, hx(cols[3])); P.rect(x - over + i, y - h, w + 2 * over - 2 * i, 1, hx(cols[2])); P.rect(x - over + i - 1, y - h - 2, w + 2 * over - 2 * i + 2, 1, INKC)
    P.rect(x - over, y, w + 2 * over, 1, INKC); P.rect(x - over, y - 1, w + 2 * over, 1, hx(cols[3]) * .95)
def chimney(P, x, y, h=11, w=7):
    P.rect(x - 1, y - h - 1, w + 2, h + 1, INKC); P.rect(x, y - h, w, h, '7a4e3a')
    for j in range(h):
        for i in range(w):
            if j % 2 == 1 and (i + j // 2 * 2) % 4 == 0: P.dot(x + i, y - h + j, '5a3728')
    P.rect(x + w - 2, y - h, 2, h, '583626'); P.rect(x - 1, y - h, w + 2, 2, '9a6a4e')
    for q in (1, w - 3): P.rect(x + q, y - h - 4, 2, 4, 'b07a58'); P.rect(x + q + 1, y - h - 4, 1, 4, '7e523a'); P.rect(x + q - 1, y - h - 5, 1, 5, INKC); P.rect(x + q + 2, y - h - 5, 1, 5, INKC); P.rect(x + q, y - h - 5, 2, 1, INKC)
def wall(P, x, y, w, h, kind):
    col = {'brick': '8c5b45', 'plaster': 'cdc2a4', 'sage': '98a386', 'ochre': 'c2a168', 'stone': '9d9684', 'blue': '8e9ca0', 'pink': 'c39c86'}[kind]
    for j in range(h):
        for i in range(w):
            k = 1.05 - .2 * i / w - (.1 if j < 3 else 0) + (R.random() - .5) * .05; c = hx(col)
            if kind == 'brick': c = hx('b09a84') * .8 if j % 3 == 2 or (i + (j // 3 % 2) * 3) % 6 == 5 else c * (R.choice([.88, 1, 1.1]))
            if kind == 'stone' and (j % 6 == 5 or (i + (j // 6 % 2) * 5) % 10 == 9): c = c * .74
            P.rect(x + i, y - h + j, 1, 1, c * k)
    if kind != 'brick':
        for _ in range(w * h // 90): a, b = R.randint(0, w - 3), R.randint(0, h - 2); P.rect(x + a, y - h + b, R.randint(1, 3), 1, hx(col) * .84)
    P.rect(x - 1, y - h, 1, h, INKC); P.rect(x + w, y - h, 1, h, INKC); P.rect(x, y - 2, w, 2, hx(col) * .5); P.rect(x, y - h, w, 2, hx(col) * .55)
def lit(P, x, y, w, h): P.lit[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = [255, 190, 96, 235]
def sash(P, x, y, w=9, h=14, frame='e6dfcb', sill=True):
    P.rect(x - 1, y - 1, w + 2, h + 2, INKC); P.rect(x, y, w, h, frame)
    for j in range(h):
        for i in range(w):
            if i in (0, w - 1) or j in (0, h - 1) or j == h // 2 or (i - w // 2) == 0 or (j - h // 4 == 0) or (j - h * 3 // 4 == 0): continue
            c = mix('2a3640', '6e8894', max(0, 1 - (i * .8 + j) / (w + h * .8)) ** 1.6); P.dot(x + i, y + j, c)
            if y + j < P.h and x + i < P.w: lit(P, x + i, y + j, 1, 1)
    if sill: P.rect(x - 2, y + h, w + 4, 1, 'd9d0b8'); P.rect(x - 2, y + h + 1, w + 4, 1, INKC)
def leaded(P, x, y, w=14, h=11):
    P.rect(x - 1, y - 1, w + 2, h + 2, INKC); P.rect(x, y, w, h, '5b4030')
    for j in range(1, h - 1):
        for i in range(1, w - 1):
            if i == w // 2: continue
            if (i + j) % 4 == 0 or (i - j) % 4 == 0: P.dot(x + i, y + j, '46403a'); continue
            P.dot(x + i, y + j, mix('33434a', '86a09c', R.random() * .5 + (.35 if i + j < 9 else 0))); lit(P, x + i, y + j, 1, 1)
def door(P, x, y, col, w=12, h=24, fan=True):
    P.rect(x - 2, y - h - 2, w + 4, h + 2, INKC); P.rect(x - 1, y - h - 1, w + 2, h + 1, 'd8cfb6'); P.rect(x, y - h, w, h, col); c = hx(col)
    top = 5 if fan else 0
    if fan:
        P.rect(x, y - h, w, 5, '2b3238')
        for i in range(w): P.dot(x + i, y - h + 4 - int(4 * np.sin(np.pi * (i + .5) / w)), 'd8cfb6')
        for q in (w // 4, w // 2, w * 3 // 4): P.rect(x + q, y - h + 1, 1, 4, 'd8cfb6')
        lit(P, x + 1, y - h + 1, w - 2, 3)
    ph = (h - top - 5) // 2
    for r in range(2):
        for q in range(2): X = x + 1 + q * (w // 2); Y = y - h + top + 2 + r * (ph + 1); P.rect(X, Y, w // 2 - 2, ph - 1, c * .72); P.rect(X, Y + ph - 1, w // 2 - 2, 1, c * 1.35); P.rect(X + w // 2 - 2, Y, 1, ph, c * 1.3)
    P.rect(x + w - 3, y - (h - top) // 2 - 1, 1, 2, 'e8c46a'); P.rect(x - 3, y, w + 6, 2, 'b3ab98'); P.rect(x - 3, y + 2, w + 6, 1, INKC)
def shopwin(P, x, y, w=22, h=19, col='3d5a50', goods=0):
    P.rect(x - 1, y - h - 1, w + 2, h + 1, INKC); P.rect(x, y - h, w, h, col); c = hx(col); P.rect(x, y - h, w, 1, c * 1.5); P.rect(x + 1, y - 5, w - 2, 4, c * .75); P.rect(x + 1, y - 5, w - 2, 1, c * 1.4)
    for j in range(2, h - 6):
        for i in range(2, w - 2):
            if (i - 2) % 5 == 4 or (j - 2) % 6 == 5: P.dot(x + i, y - h + j, c * 1.25); continue
            P.dot(x + i, y - h + j, mix('232b30', '7d9698', max(0, .9 - (i + j * 1.2) / 22))); lit(P, x + i, y - h + j, 1, 1)
    G = [['b65a4a', '5a7aa0', 'c9b26a', '7c4a7a'], ['b98a4a', 'd0a860', '9a6a38', 'd8bc80'], ['c8c0a8', '8a9aa0', '6a7a8a', 'd8d0c0'], ['5a7a48', 'b04a3a', 'd09a3a', '7a9a58']][goods]
    for i in range(3, w - 4, 4): g = R.choice(G); hh = R.randint(3, 5); P.rect(x + i, y - 6 - hh, 3, hh, g); P.rect(x + i, y - 6 - hh, 3, 1, hx(g) * 1.3)
def fascia(P, x, y, w, col, word=''):
    P.rect(x - 1, y - 1, w + 2, 9, INKC); P.rect(x, y, w, 7, col); P.rect(x, y, w, 1, hx(col) * 1.5); P.rect(x, y + 6, w, 1, hx(col) * .6); n = len(word) * 4 - 1; X = x + (w - n) // 2
    for ch in word:
        for j, row in enumerate(FONT[ch]):
            for i, b in enumerate(row):
                if b == '1': P.dot(X + i, y + 1 + j, 'e8c878')
        X += 4
FONT = {k: v.split() for k, v in {'A': '010 101 111 101 101', 'B': '110 101 110 101 110', 'C': '011 100 100 100 011', 'D': '110 101 101 101 110', 'E': '111 100 110 100 111', 'F': '111 100 110 100 100', 'G': '011 100 101 101 011', 'H': '101 101 111 101 101', 'I': '111 010 010 010 111', 'K': '101 110 100 110 101', 'L': '100 100 100 100 111', 'M': '101 111 111 101 101', 'N': '110 101 101 101 101', 'O': '010 101 101 101 010', 'P': '110 101 110 100 100', 'R': '110 101 110 101 101', 'S': '011 100 010 001 110', 'T': '111 010 010 010 010', 'U': '101 101 101 101 111', 'V': '101 101 101 101 010', 'W': '101 101 111 111 101', 'X': '101 101 010 101 101', 'Y': '101 101 010 010 010', 'Q': '010 101 101 110 011', '&': '010 101 010 101 011', ' ': '000 000 000 000 000'}.items()}
def awning(P, x, y, w, a, b, d=9):
    for j in range(d):
        for i in range(-j // 3, w + j // 3): c = hx(a if ((i + 40) // 4) % 2 else b); P.rect(x + i, y + j, 1, 1, c * (1.08 - .03 * j))
        P.rect(x - j // 3 - 1, y + j, 1, 1, INKC); P.rect(x + w + j // 3, y + j, 1, 1, INKC)
    k = (d - 1) // 3
    for i in range(-k, w + k): q = 2 if ((i + 40) % 4) in (1, 2) else 1; P.rect(x + i, y + d, 1, q, hx(a if ((i + 40) // 4) % 2 else b) * .82); P.rect(x + i, y + d + q, 1, 1, INKC)
    P.dark(x - 1, y + d + 2, w + 3, 4, .62)
def box(P, x, y, w): # flowers on a sill
    P.rect(x - 1, y, w + 2, 4, INKC); P.rect(x, y + 1, w, 2, '6a4a34')
    for i in range(w): P.rect(x + i, y - R.randint(1, 2), 1, 2, R.choice(['5a7a3c', '6e8c46', 'c65a4a', 'e0c060', '5a7a3c']))
def georgian(P, x, y, w, kind='brick', dc='24443c', slate=True, n=3, st=2):
    h = 27 * st; wall(P, x, y, w, h, kind); P.rect(x, y - h, w, 2, 'd8cfb6'); P.rect(x - 1, y - h + 2, w + 2, 1, INKC); P.rect(x, y - 28, w, 1, 'c8bea4')
    gap = w / n; di = R.randint(0, n - 1)
    for f in range(st):
        for i in range(n):
            X = round(x + gap * (i + .5)) - 4
            if f == 0 and i == di: door(P, X - 1, y, dc)
            else: sash(P, X, y - 23 - 27 * f, 9, 14); P.rect(X - 1, y - 26 - 27 * f, 11, 2, 'cbbfa6')
    if R.random() < .6: i = (di + 1) % n; box(P, round(x + gap * (i + .5)) - 5, y - 10, 11)
    roof(P, x, y - h, w, 20, SLATE if slate else TILE, hip=True); chimney(P, x + 3 if R.random() < .5 else x + w - 10, y - h - 12)
def tudor(P, x, y, w, shop=None):
    h = 50; wall(P, x, y, w, 24, 'plaster'); wall(P, x - 2, y - 24, w + 4, 26, 'plaster'); B = '3a2a22'
    def beam(a, b, c, d): P.rect(a, b, c, d, B); P.rect(a, b, c if c > d else 1, 1 if c > d else d, '5e4636')
    beam(x - 2, y - 26, w + 4, 3); P.rect(x - 2, y - 23, w + 4, 1, INKC); beam(x - 2, y - 38, w + 4, 2)
    for i in range(0, w + 3, 8): beam(x - 2 + i, y - 50, 2, 26)
    beam(x + w, y - 50, 2, 26); beam(x, y - 23, 2, 23); beam(x + w - 2, y - 23, 2, 23)
    apex = x + w // 2; gh = min(24, w // 2 + 4)
    for j in range(gh):                                       # a gable, looking at the street
        hw = int((j + 1) / gh * (w / 2 + 3)); yy = y - 50 - gh + j
        for i in range(-hw, hw + 1): P.rect(apex + i, yy, 1, 1, hx('cdc2a4') * (1.02 - .16 * (i + hw) / (2 * hw + 1)) if hw - abs(i) > 3 else B)
        for q in (-hw - 2, -hw - 1, hw + 1, hw + 2): P.rect(apex + q, yy, 1, 1, TILE[2] if q < 0 else TILE[0])
        P.rect(apex - hw - 3, yy, 1, 1, INKC); P.rect(apex + hw + 3, yy, 1, 1, INKC)
    for k in (-1, 0, 1): P.line(apex + k * gh // 4, y - 51, apex + k * gh // 4, y - 50 - gh + 4 + abs(k) * gh // 2, B)
    leaded(P, apex - 7, y - 48, 14, 10); 
    if w > 34: leaded(P, x + 2, y - 48, 9, 10); leaded(P, x + w - 11, y - 48, 9, 10)
    if shop: word, col, goods = shop; shopwin(P, x + 3, y, w - 20, 17, col, goods); door(P, x + w - 14, y, col, 10, 20, False); fascia(P, x + 1, y - 27, w - 2, col, word)
    else: door(P, x + 4, y, '4a3226', 11, 21, False); leaded(P, x + 19, y - 18, w - 23, 11)
def shop(P, x, y, w, kind, col, word, goods, aw=None, slate=True):
    h = 54; wall(P, x, y, w, h, kind); P.rect(x, y - h, w, 2, 'd8cfb6'); dw = 14; shopwin(P, x + 2, y, w - dw - 5, 19, col, goods); door(P, x + w - dw, y, col, 11, 21, True); fascia(P, x + 1, y - 31, w - 2, col, word)
    n = max(2, w // 15); g = w / n
    for i in range(n): sash(P, round(x + g * (i + .5)) - 4, y - 49, 9, 14)
    if aw: awning(P, x + 1, y - 22, w - dw - 3, *aw)
    roof(P, x, y - h, w, 22, SLATE if slate else TILE); chimney(P, x + w - 11, y - h - 13)
def cottage(P, x, y, w):
    wall(P, x, y, w, 27, 'stone'); door(P, x + w // 2 - 5, y, '5a3a2c', 10, 20, False); leaded(P, x + 3, y - 20, 10, 11); leaded(P, x + w - 13, y - 20, 10, 11)
    for j in range(26):                                        # thatch
        a = int((25 - j) * .3); yy = y - 27 - 24 + j
        for i in range(x - 4 + a, x + w + 4 - a): c = mix('6a5a3a', 'a89460', .75 - j / 40 + (R.random() - .5) * .5) * (.78 if (i * 7 + j) % 5 == 0 else 1); P.rect(i, yy, 1, 1, c)
        P.rect(x - 5 + a, yy, 1, 1, INKC); P.rect(x + w + 4 - a, yy, 1, 1, INKC)
    P.rect(x + 4, y - 52, w - 8, 1, INKC); P.rect(x + 4, y - 51, w - 8, 2, 'b8a470'); P.rect(x - 4, y - 26, w + 8, 1, INKC)
    for i in range(x + 5, x + w - 5, 4): P.line(i, y - 48, i + 2, y - 46, '55462c'); P.line(i + 2, y - 46, i + 4, y - 48, '55462c')
    chimney(P, x + w - 12, y - 44, 13)
def hedge(P, x, y, w, h=7):
    for j in range(h):
        for i in range(w): c = ['22301f', '34472b', '4b6238', '6a8048'][int(np.clip((h - j) / h * 2.4 + (R.random() - .4) * 1.6, 0, 3))]; P.rect(x + i, y - h + j, 1, 1, c)
    P.rect(x, y - h - 1, w, 1, '10160f'); P.rect(x, y, w, 1, '10160f')
def hanging(P, x, y, col, art): # an inn's sign on its bracket
    P.rect(x, y, 12, 1, INKC); P.rect(x + 1, y + 1, 11, 11, INKC); P.rect(x + 2, y + 2, 9, 9, col); P.rect(x + 2, y + 2, 9, 1, 'e8c878'); P.rect(x + 2, y + 10, 9, 1, 'a8823c'); P.rect(x + 5, y + 4, 3, 5, art); P.rect(x + 4, y + 5, 5, 2, art)
def church(P, x, y, w):
    C = 'stone'; nx = x + 26; wall(P, nx, y, w - 26, 34, C)
    for i in range(3):
        X = nx + 5 + i * 16
        for j in range(22):
            hw = 4 if j > 5 else int(4 * np.sqrt(max(0, 1 - ((5 - j) / 6) ** 2)))
            for k in range(-hw, hw + 1): P.rect(X + 4 + k, y - 28 + j, 1, 1, '3a3a40' if abs(k) == hw or j == 21 or k == 0 else R.choice(['4a5a72', '6a4a52', '5a6a58', '7a7048', '46566a'])); lit(P, X + 4 + k, y - 28 + j, 1, 1)
        P.rect(X + 12, y - 32, 3, 32, 'b0a894'); P.rect(X + 14, y - 32, 1, 32, '6a6456')
    roof(P, nx, y - 34, w - 26, 27, SLATE); tw = 25; wall(P, x, y, tw, 74, C)
    for q in (0, tw - 3): P.rect(x + q, y - 74, 3, 74, 'b4ac98'); P.rect(x + q + 2, y - 74, 1, 74, '6a6456')
    for yy in (y - 30, y - 52): P.rect(x - 1, yy, tw + 2, 2, 'bdb5a0'); P.rect(x - 1, yy + 2, tw + 2, 1, INKC)
    for i in range(0, tw + 2, 5): P.rect(x - 2 + i, y - 80, 4, 6, INKC); P.rect(x - 1 + i, y - 79, 3, 6, 'b4ac98')
    door(P, x + 6, y, '4a3226', 13, 22, False)
    for j in range(8): hw = int(7 * np.sqrt(1 - ((7 - j) / 8) ** 2)); P.rect(x + 12 - hw, y - 29 + j, hw * 2 + 1, 1, 'c4bca6'); P.rect(x + 12 - hw + 1, y - 29 + j, hw * 2 - 1, 1, '3a2c24')
    for j in range(15): hw = 3 if j > 3 else j; P.rect(x + 12 - hw - 1, y - 70 + j, hw * 2 + 3, 1, 'c4bca6'); P.rect(x + 12 - hw, y - 70 + j, hw * 2 + 1, 1, '1e2026' if j % 3 else '5a564c')
    for a in range(60):                                         # the clock
        for r_ in range(6): X, Y = round(x + 12 + r_ * np.cos(a / 60 * 6.283)), round(y - 42 + r_ * np.sin(a / 60 * 6.283)); P.rect(X, Y, 1, 1, 'e8e0c4' if r_ < 5 else '2a2420')
    P.line(x + 12, y - 42, x + 12, y - 45, '1a1614'); P.line(x + 12, y - 42, x + 9, y - 42, '1a1614')
    for j in range(46):                                         # the spire
        hw = (j + 1) / 46 * 10
        for i in range(-int(hw), int(hw) + 1): c = hx(SLATE[2] if i < -hw * .25 else SLATE[1] if i < hw * .35 else SLATE[0]) * (.86 if j % 4 == 3 else 1.04); P.rect(x + 12 + i, y - 80 - 46 + j, 1, 1, c)
        P.rect(x + 12 - int(hw) - 1, y - 126 + j, 1, 1, INKC); P.rect(x + 12 + int(hw) + 1, y - 126 + j, 1, 1, INKC)
    P.rect(x + 12, y - 133, 1, 8, 'c8a04a'); P.rect(x + 10, y - 131, 5, 1, 'c8a04a')
def stone_(P, x, y): P.rect(x - 1, y - 8, 7, 8, INKC); P.rect(x, y - 7, 5, 7, 'a8a290'); P.rect(x, y - 7, 1, 7, 'c4beaa'); P.rect(x + 1, y - 5, 3, 1, '7a7464'); P.rect(x + 1, y - 3, 2, 1, '7a7464'); P.rect(x, y, 7, 1, '1f281a')
# ---------- the plan of it ----------
T = Pic(WW, WH); cobbles(T, 0, 0, WW, WH, True)
def blocks():
    for r in range(-1, 5):
        y0 = SY[r] + HW if r >= 0 else SY[0] - HW - 118 + 2 * HW; y1 = SY[r + 1] - HW if r < 4 else WH + 60
        for c in range(-1, 4): yield c, r, (SX[c] + HW if c >= 0 else -44), y0, (SX[c + 1] - HW if c < 3 else WW + 44), y1
for c, r, x0, y0, x1, y1 in blocks():
    if (c, r) == (1, 2): continue
    flags(T, x0 - 4, y0, 5, y1 - y0); flags(T, x1 - 1, y0, 5, y1 - y0); flags(T, x0 - 4, y0 - 3, x1 - x0 + 8, 4); flags(T, x0 - 4, y1 - 1, x1 - x0 + 8, 5); grass(T, x0, y0, x1 - x0, y1 - y0 - 1)
    for k in range(9): T.dark(x1 + 4, y0 + 10 + k, 9 - k // 2, 1, .8)
    T.dark(x1 + 4, y0 + 18, 7, y1 - y0 - 12, .72); T.dark(x0 + 2, y1 + 4, x1 - x0 + 6, 3, .74)   # their shade, on the street
for _ in range(150):
    x, y = R.randint(0, WW - 8), R.randint(0, WH - 4)
    if any(X - 13 < x < X + 9 for X in SX) or any(Y - 13 < y < Y + 11 for Y in SY):
        if R.random() < .7: T.line(x, y, x + R.randint(2, 4), y + R.randint(-1, 1), R.choice(['9a8650', '7c6c42', '8a7a4c']))
        else: T.rect(x, y, R.randint(4, 7), 2, '8a979a', .28); T.rect(x + 1, y, 3, 1, 'b8c4c4', .35)
# the square: a wider place, with rings of setts in it
sx0, sy0, sx1, sy1 = SX[1] + HW, SY[2] + HW, SX[2] - HW, SY[3] - HW; mx, my = (sx0 + sx1) / 2, (sy0 + sy1) / 2 + 6
for y in range(sy0, sy1):
    for x in range(sx0, sx1):
        d = np.hypot(x - mx, (y - my) * 1.25)
        if d < 40: a = np.arctan2((y - my) * 1.25, x - mx); ring = int(d // 5); n = max(6, ring * 8); s = (a / 6.2832 * n + ring * .5) % 1; e = d % 5 < 1 or s < .12; T.dot(x, y, hx(['7a7468', '8c8474', '6e6a60'][(int(a / 6.2832 * n + ring * .5 + n) * 7 + ring) % 3]) * (.55 if e else 1.16 if d % 5 < 2 else 1.))
def put(c, r, *hs):
    x = SX[c] + HW if c >= 0 else SX[0] - HW - 78 if c == -1 else 0; y = SY[r + 1] - HW if r < 4 else SY[4] + HW + 84; 
    for f, dx, w, a in hs: f(T, x + dx, y, w, *a)
def back(c, r, n=3): # a garden behind: what is seen over the lower roofs
    x = SX[c] + HW if c >= 0 else SX[0] - HW - 78; y = SY[r] + HW if r >= 0 else SY[0] - HW - 84
    for i in range(n): tree(T, x + 10 + i * 58 // max(1, n - 1), y + 11 + R.randint(-2, 3), R.randint(8, 11))
for c in range(-1, 4): back(c, -1)
put(-1, -1, (cottage, 30, 44, ())); put(0, -1, (georgian, 1, 40, ('brick', '24443c')), (shop, 43, 34, ('ochre', '5a2c26', 'BAKER', 1, ('b8483a', 'e8dcc0')))); put(1, -1, (tudor, 3, 34, (('INN', '3a4a34', 3),)), (georgian, 41, 36, ('plaster', '34405a', False, 2))); put(2, -1, (shop, 1, 38, ('sage', '2e4438', 'TOYS', 3)), (georgian, 41, 36, ('brick', '6a2c24', True, 2))); put(3, -1, (tudor, 3, 34, ()), )
back(0, 0); put(-1, 0, (georgian, 38, 39, ('blue', '3a2c4a', True, 2))); put(0, 0, (tudor, 3, 34, (('BOOKS', '3a2f4c', 2),)), (cottage, 42, 32, ()))
put(1, 0, (georgian, 1, 40, ('plaster', '5a2c26', True)), (shop, 43, 34, ('pink', '34506a', 'HATS', 2, ('47688a', 'e8dcc0'))))
back(2, 0, 2)
hedge(T, SX[2] + HW + 1, SY[1] - HW, 76, 6)
for q in ((8, 40), (22, 34), (36, 44), (50, 36), (64, 42), (14, 58), (31, 62), (56, 60), (68, 66)): stone_(T, SX[2] + HW + q[0], SY[0] + HW + q[1])
tree(T, SX[2] + HW + 44, SY[1] - HW - 24, 9, ('121c18', '1c2c22', '2a3e2c', '3a5236', '50683f'))
put(3, 0, (georgian, 1, 40, ('brick', '34405a'))); put(-1, 1, (tudor, 40, 34, ()))
put(0, 1, (georgian, 1, 45, ('sage', '6a2c24', True)), (cottage, 50, 26, ())); back(0, 1, 2)
put(0, 1, (georgian, 1, 45, ('sage', '6a2c24', True)))
church(T, SX[1] + HW + 1, SY[2] - HW, 76)
put(2, 1, (shop, 1, 39, ('ochre', '24443c', 'MERCER', 0, ('3f6a58', 'e8dcc0'))), (tudor, 43, 32, ())); put(3, 1, (shop, 1, 38, ('blue', '5a3a2c', 'TEA', 1)))
put(-1, 2, (shop, 38, 39, ('pink', '3a4a34', 'WIGS', 2, ('8a5a8a', 'e8dcc0'), False))); put(0, 2, (tudor, 2, 36, (('MEAT', '6a2c24', 3),)), (georgian, 41, 36, ('brick', '24443c', True, 2)))
back(2, 2, 2); put(2, 2, (cottage, 4, 34, ()), (georgian, 43, 34, ('plaster', '34405a', False, 2))); put(3, 2, (tudor, 3, 34, ()))
put(-1, 3, (cottage, 38, 36, ())); put(0, 3, (shop, 1, 38, ('sage', '4a3226', 'CLOCKS', 2, None, False)), (tudor, 42, 34, (('ALE', '3a4a34', 1),)))
put(1, 3, (georgian, 1, 76, ('brick', '24443c', True, 5))); put(2, 3, (georgian, 1, 36, ('blue', '6a2c24', True, 2)), (shop, 40, 37, ('ochre', '34506a', 'SHOES', 2, ('b8483a', 'e8dcc0')))); put(3, 3, (georgian, 1, 40, ('plaster', '24443c')))
for c, w in ((-1, 0), (0, 1), (1, 0), (2, 1), (3, 0)): put(c, 4, *([(georgian, 1, 38, ('brick', '24443c', True, 2)), (shop, 41, 36, ('sage', '3a4a34', 'INN', 1))] if w else [(tudor, 1, 36, ()), (georgian, 40, 37, ('plaster', '24443c', False, 2))]))
hanging(T, SX[1] + HW + 33, SY[0] - HW - 46, '3a5a40', 'e8dcc0'); hanging(T, SX[0] + HW + 75, SY[4] - HW - 44, '6a2c24', 'e8c878')
def lampost(x, y): T.rect(x - 1, y - 29, 3, 29, INKC); T.rect(x, y - 28, 1, 28, '4a4a52'); T.rect(x - 3, y - 38, 7, 9, INKC); T.rect(x - 2, y - 37, 5, 7, '8a9890'); T.rect(x, y - 37, 1, 7, INKC); T.rect(x - 2, y - 40, 5, 2, INKC); T.rect(x - 2, y, 5, 1, INKC); lit(T, x - 2, y - 37, 5, 7)
for x, y in ((SX[1] - 20, SY[1] - 14), (SX[2] + 21, SY[3] - 14), (SX[0] + 21, SY[3] - 14), (SX[3] - 21, SY[2] - 14), (SX[2] - 20, SY[2] - 14), (SX[1] + 24, SY[2] + 30), (SX[2] - 24, SY[2] + 30)): lampost(x, y)
def barrel(P, x, y): P.rect(x - 1, y - 12, 10, 12, INKC); [P.rect(x + i, y - 11, 1, 10, hx('8a6240') * (1.15 - .09 * i)) for i in range(8)]; P.rect(x, y - 9, 8, 1, '3a3836'); P.rect(x, y - 4, 8, 1, '3a3836'); P.rect(x + 1, y - 12, 6, 2, '6a4a30')
def crate(P, x, y, f): P.rect(x - 1, y - 9, 12, 9, INKC); P.rect(x, y - 8, 10, 7, '9a7850'); P.rect(x, y - 5, 10, 1, '5e452c'); P.rect(x + 4, y - 8, 1, 7, '6e5234'); [P.rect(x + 1 + (i * 3) % 9, y - 9 - i % 2, 2, 2, f) for i in range(5)]
for x, y in ((SX[0] + 19, SY[1] - 12), (SX[2] + 60, SY[0] - 11), (SX[1] - 24, SY[4] - 12), (SX[3] - 28, SY[1] - 11)): barrel(T, x, y)
for x, y, f in ((SX[2] + 66, SY[2] - 11, 'b04a3a'), (SX[0] + 28, SY[0] - 11, 'd0a860'), (SX[1] + 30, SY[4] - 11, '6a8a48')): crate(T, x, y, f)
# ---------- what is set across a street ----------
def stall():
    P = Pic(40, 46, True); 
    for x in (3, 34): P.rect(x - 1, 10, 4, 34, INKC); P.rect(x, 10, 2, 33, '7a5a3c')
    P.rect(1, 27, 38, 15, INKC); P.rect(2, 28, 36, 13, 'b9ab8c'); [P.rect(2 + i, 29, 1, 12, 'a0927a') for i in range(0, 36, 5)]; P.rect(2, 26, 36, 4, '8a6846'); P.rect(2, 26, 36, 1, 'b08a60')
    for i, f in enumerate(('b04a3a', 'd09a3a', '6a8a48', 'c8a060', '8a5a7a')):
        P.rect(3 + i * 7, 22, 7, 5, INKC); P.rect(4 + i * 7, 23, 5, 4, '9a7850')
        for q in range(4): P.rect(4 + i * 7 + q % 3 * 2 - (q > 2), 20 + q // 3 * 2 - 0, 2, 2, hx(f) * R.uniform(.85, 1.2))
    awning(P, 3, 4, 34, '8a3a30', 'e4d8bc', 11); P.a[(P.p.sum(2) > 0)] = 1; P.rect(2, 3, 36, 1, INKC); P.save('nd_stall')
def narrow():
    P = Pic(38, 112, True); x, w, y = 3, 32, 110; wall(P, x, y, w, 74, 'plaster')
    for q in (0, 28): P.rect(x + q, y - 74, 4, 74, '3a2a22'); P.rect(x + q, y - 74, 1, 74, '5e4636')
    for yy in (24, 49): P.rect(x, y - yy, w, 3, '3a2a22'); P.rect(x, y - yy, w, 1, '5e4636')
    door(P, x + 10, y, '26201e', 12, 21, False)
    leaded(P, x + 8, y - 43, 16, 13); leaded(P, x + 8, y - 68, 16, 13); P.line(x + 4, y - 26, x + 8, y - 46, '3a2a22'); P.line(x + 27, y - 26, x + 24, y - 46, '3a2a22')
    gh = 26
    for j in range(gh):
        hw = int((j + 1) / gh * 17); yy = y - 74 - gh + j
        for i in range(-hw, hw + 1): P.rect(19 + i, yy, 1, 1, hx('cdc2a4') * (1 - .2 * (i + hw) / (2 * hw + 1)) if hw - abs(i) > 4 else hx('3a2a22') if hw - abs(i) > 2 else hx(TILE[2] if i < 0 else TILE[0]))
        P.rect(19 - hw - 1, yy, 1, 1, INKC); P.rect(19 + hw + 1, yy, 1, 1, INKC)
    leaded(P, 15, y - 84, 9, 8); P.save('nd_narrow')
# ---------- the irons. Modelled in relief, and seen from where the houses are seen ----------
def relief(w, h, f, ramp, name, K=8, sq=1.):
    X, Y = np.meshgrid((np.arange(w * K) + .5) / K - w / 2, (np.arange(h * K) + .5) / K - h / 2); H, kind = f(X, Y / sq)
    gy, gx = np.gradient(H, 1 / K); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); L = np.clip((gx * .5 + gy * .72 + .55) * nz, 0, 1.3) * .8 + np.clip(H, -2, 4) * .06
    b = lambda a: a.reshape(h, K, w, K).mean((1, 3)); m = b((kind > 0).astype(float)); out = np.zeros((h, w, 3)); q = b(L * (kind > 0)) / np.maximum(m, 1e-6); by = np.tile(np.array([[0, 2], [3, 1]]) / 4 - .375, (h // 2 + 1, w // 2 + 1))[:h, :w]
    k = np.round(b(kind.astype(float)) / np.maximum(m, 1e-6)).astype(int)
    for i, r in enumerate(ramp, 1): C = np.array([hx(c) for c in r]); v = np.clip((q * len(r) + by * .5).astype(int), 0, len(r) - 1); out = np.where((k == i)[..., None], C[v], out)
    Image.fromarray(np.dstack([out, (m > .5) * 255]).astype('uint8'), 'RGBA').save(OUT + name + '.png')
IRON = ['0c0b10', '1d1c22', '34333a', '56545a', '807c7c', 'b4ada4']; HOLE = ['040506', '060809', '0a0d0e']; KERB = ['26241f', '4a463e', '6e685c', '8f8878', 'b0a894', 'cbc3ae']; BRASS = ['2a1a0a', '5c3f18', '92692c', 'c4964a', 'eac878', 'fff0bc']
dome = lambda q: np.sqrt(np.clip(1 - q, 0, 1))
def drain(X, Y):
    ax, ay = np.abs(X), np.abs(Y); H = np.where((ax < 16.6) & (ay < 11.4), 1. + .25 * np.sin(X * .9) * np.sin(Y * .8), 0); k = np.where(H > 0, 1, 0)
    H = np.where((k == 1) & ((np.abs(((X + 40) % 11) - 5.5) > 5.1) | (np.abs(Y) < .3)) & ~((ax < 13) & (ay < 8)), .3, H)
    fr = (ax < 13) & (ay < 8.2); H = np.where(fr, 2.2 - .5 * (np.maximum(ax - 11.8, ay - 7) ** 2), H); k = np.where(fr, 2, k); ho = (ax < 11) & (ay < 6.2); H = np.where(ho, -1, H); k = np.where(ho, 3, k)
    bar = ho & (np.abs((X + 44) % 4 - 2) < 1.05); H = np.where(bar, .8 + 1.2 * dome((((X + 44) % 4 - 2) / 1.05) ** 2), H); k = np.where(bar, 2, k); cr = ho & (np.abs(Y) < .8); H = np.where(cr, 1.6 + .8 * dome((Y / .8) ** 2), H); k = np.where(cr, 2, k); return H, k
relief(34, 24, drain, (KERB, IRON, HOLE), 'nd_drain')
def great(X, Y):                                               # in the middle of the square: twelve bars, and every one of them turns the same way
    r = np.hypot(X, Y); t = np.arctan2(Y, X); H = np.where(r < 31.5, 1 + .3 * np.sin(t * 9) * np.sin(r), 0); k = np.where(r < 31.5, 1, 0); H = np.where((r < 31.5) & (np.abs(((t / 6.2832 * 20) % 1) - .5) > .46), .2, H)
    ring = lambda a, b, h: (np.abs(r - a) < b, h + 1.4 * dome(((r - a) / b) ** 2)); m, v = ring(25, 2.2, 1.6); H = np.where(m, v, H); k = np.where(m, 2, k)
    bead = np.hypot((t / 6.2832 * 36 % 1 - .5) * 6.2832 * 25 / 36, r - 25); H = np.where(bead < 1.3, 3 + 1.4 * dome((bead / 1.3) ** 2), H); k = np.where(bead < 1.3, 3, k)
    ho = r < 23; H = np.where(ho, -1, H); k = np.where(ho, 4, k); a = t * 9 / 6.2832 + 2.1 * np.log(r + 3); d = (a % 1 - .5) * 6.2832 * np.maximum(r, 4) / 9 * .42; wd = .8 + r * .035; m = ho & (np.abs(d) < wd); H = np.where(m, 1 + 1.5 * dome((d / wd) ** 2), H); k = np.where(m, 2, k)
    m = r < 6; H = np.where(m, 3 + 1.8 * dome((r / 6) ** 2) + .5 * np.cos(t * 8), H); k = np.where(m, 2, k); m = r < 3.2; H = np.where(m, 4.4 + 2 * dome((r / 3.2) ** 2), H); k = np.where(m, 3, k); return H, k
relief(68, 50, great, (KERB, IRON, BRASS, HOLE), 'nd_great', sq=.74)
# all of it under one sky: a little cooler low down on the right, and grain
yy, xx = np.mgrid[0:WH, 0:WW]; g = T.p.mean(2, keepdims=True); T.p = (g + (T.p - g) * .84) * (.97 + .05 * np.sin(xx / 70 + yy / 110))[..., None] * np.array([1.0, .99, .95])
T.save('nd_town'); L = T.lit; Image.fromarray(L.astype('uint8'), 'RGBA').save(OUT + 'nd_town_lit.png', optimize=True); stall(); narrow()
import os; print({n: os.path.getsize(OUT + n + '.png') // 1024 for n in ('nd_town', 'nd_town_lit', 'nd_stall', 'nd_narrow')})
