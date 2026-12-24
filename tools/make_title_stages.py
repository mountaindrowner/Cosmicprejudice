# The title picture, as it is before anything has happened: the same house, the same trees, the same lawn, in spring.
# The dusk picture (title.png) is taken apart into sky, trees, house and lawn, and each part is given its daylight colours,
# so that the game can put the daylight back a part at a time. Nothing is drawn afresh but the blossom, the flowers and two small people.
import os, sys, random
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = ROOT + '/game/assets/img/'
im = Image.open(G + 'title.png').convert('RGB'); px = im.load(); W, H = im.size
lum = lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11
PAL = sorted({px[x, y] for x in range(W) for y in range(H)}, key=lum)
I = [[PAL.index(px[x, y]) for x in range(W)] for y in range(H)]
SKYC = {13, 14, 16, 18, 20, 21, 22, 24, 26, 27, 29, 30, 31}; BROWN = {4, 7, 9, 11}; GREEN = {3, 5, 6, 8, 10, 12, 15}; LAWNC = {12, 15, 17, 19, 21, 23, 25, 28}
def inpoly(x, y, P):
    c = False; n = len(P)
    for i in range(n):
        (x0, y0), (x1, y1) = P[i], P[(i + 1) % n]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c = not c
    return c
HOUSE = [(88, 128), (118, 128), (118, 116), (122, 116), (122, 103), (138, 103), (138, 116), (162, 116), (162, 110), (173, 110), (173, 98), (188, 98), (188, 116), (201, 116), (201, 211), (88, 211)]
# where the lawn begins, column by column
hz = []
for x in range(W):
    y = 196
    while y < 250 and not all(I[y + d][x] in LAWNC for d in range(3)): y += 1
    hz.append(y)
hz = [min(hz[max(0, x - 2):x + 3]) for x in range(W)]
SKY, TREE, HSE, LAWN, WATER, WIN, ROOF, BIRD = 1, 2, 3, 4, 5, 6, 7, 8
WINS = [(97, 149, 104, 167), (111, 149, 117, 167), (127, 149, 136, 167), (146, 149, 155, 167), (166, 149, 175, 167), (192, 149, 199, 167),
        (97, 182, 105, 200), (111, 182, 117, 200), (127, 182, 136, 200), (166, 182, 175, 200), (192, 182, 199, 200)]
inwin = lambda x, y: any(a <= x <= c and b <= y <= d for a, b, c, d in WINS)
C = [[0] * W for _ in range(H)]
for y in range(H):
    for x in range(W):
        i = I[y][x]
        if y >= hz[x]: C[y][x] = LAWN; continue
        inh = inpoly(x + .5, y + .5, HOUSE)
        if inh and inwin(x, y): C[y][x] = WIN; continue
        if i in SKYC: C[y][x] = WATER if (y > 196 and x < 92 and i in (16, 18, 20)) else SKY; continue
        if inh:
            if i in BROWN: C[y][x] = HSE
            elif y < 133 and x > 108 and i in GREEN: C[y][x] = ROOF
            elif i in GREEN: C[y][x] = TREE
            else: C[y][x] = -1   # the darkest colours belong to both: settled below, by their neighbours
        else: C[y][x] = TREE
for _ in range(6):
    for y in range(H):
        for x in range(W):
            if C[y][x] != -1: continue
            n = [C[yy][xx] for yy in range(max(0, y - 2), min(H, y + 3)) for xx in range(max(0, x - 2), min(W, x + 3))]
            h, t = n.count(HSE) + n.count(ROOF) + n.count(WIN), n.count(TREE)
            if h + t: C[y][x] = HSE if h * 1.0 >= t else TREE
for y in range(H):
    for x in range(W):
        if C[y][x] == -1: C[y][x] = HSE
# the slates: all that lies between the ridge and the cornice, but for the pediment in front of them
RF = [(110, 130), (124, 119), (200, 117), (200, 130)]; PED = [(150.5, 119.5), (115, 140), (186, 140)]
for y in range(116, 131):
    for x in range(108, 201):
        if C[y][x] in (HSE, ROOF, TREE) and inpoly(x + .5, y + .5, RF) and not inpoly(x + .5, y + .5, PED) and x < 197: C[y][x] = ROOF
# a dark speck alone in the sky is a bird
for y in range(2, 120):
    for x in range(2, W - 2):
        if C[y][x] == TREE and sum(C[yy][xx] == SKY for yy in range(y - 2, y + 3) for xx in range(x - 2, x + 3)) >= 19: C[y][x] = BIRD
# the trees that hang down over the lawn at either side keep their own colours
for y in range(190, 245):
    for x in list(range(0, 14)) + list(range(190, W)):
        if C[y][x] == LAWN and I[y][x] in (0, 1, 2, 3) and y < (224 if x < 14 else 242): C[y][x] = TREE
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'classes':
    o = Image.new('RGB', (W, H)); p = o.load(); K = {0: (0, 0, 0), SKY: (90, 160, 255), TREE: (30, 150, 40), HSE: (200, 80, 50), LAWN: (160, 220, 90), WATER: (0, 255, 255), WIN: (255, 255, 0), ROOF: (150, 150, 200), BIRD: (255, 0, 255)}
    for y in range(H):
        for x in range(W): k = K[C[y][x]]; s = .5 + .5 * I[y][x] / 31; p[x, y] = tuple(int(v * s) for v in k)
    o.crop((0, 0, W, 250)).resize((W * 4, 1000), Image.NEAREST).save(sys.argv[2]); sys.exit()

hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def ramp(d, default): return lambda i: hx(d.get(i, default))
DAY = {
  SKY: ramp({14: '#6fb0e4', 13: '#84bde9', 16: '#a4d0ef', 18: '#c2e0f4', 20: '#e2f0f8', 21: '#fbfdfc', 22: '#eef6f4', 24: '#dceef5', 26: '#cde8f5', 27: '#c2e3f5', 29: '#d3ebf6', 30: '#f6f8ec', 31: '#ffffff'}, '#6fb0e4'),
  TREE: ramp({0: '#2a5a30', 1: '#346a32', 2: '#3f7a37', 3: '#4d8c3e', 5: '#63a147', 6: '#7cb653', 8: '#93c760', 10: '#a6d36f', 12: '#b9de7f', 15: '#cae891', 4: '#5a4532', 7: '#6d5540', 9: '#7d6449', 11: '#8c7353'}, '#d6efa0'),
  HSE: ramp({0: '#50302c', 1: '#5f3830', 2: '#6e4034', 3: '#7a4636', 5: '#7a4636', 6: '#844c3a', 4: '#96523d', 7: '#b5664b', 9: '#c97c5a', 11: '#ead9b6', 8: '#d8c4a0', 10: '#d8c4a0', 12: '#e2d0ac'}, '#f1e4c4'),
  ROOF: ramp({0: '#3a4352', 1: '#434e5f', 2: '#4c586b', 3: '#566378', 4: '#566378', 5: '#5f6d83', 6: '#6a798f', 7: '#6a798f', 8: '#76859b', 9: '#76859b', 10: '#8291a6', 11: '#8e9db1'}, '#9aa8ba'),
  WIN: ramp({0: '#5f8fbd', 1: '#6f9dc7', 2: '#82acd1', 3: '#9bbfdc', 5: '#b2cfe5', 6: '#c8deed', 8: '#f3efe2', 10: '#f3efe2', 12: '#f8f5ea', 4: '#b9a888', 7: '#d9c9a6', 9: '#e6d7b4', 11: '#efe2c2', 29: '#cfe5f2', 30: '#e3f1f8', 31: '#ffffff', 22: '#b9d4e8', 24: '#c4dcec', 26: '#cfe5f2', 27: '#d6e9f4'}, '#f3efe2'),
  LAWN: ramp({0: '#1f4d27', 1: '#245a2b', 2: '#2a652e', 3: '#2f6e30', 4: '#3a6a2e', 5: '#357431', 6: '#3f8236', 8: '#4a8f3a', 10: '#54993e', 12: '#5fa643', 15: '#6fb44a', 17: '#7dbf51', 19: '#89c857', 21: '#93cf5c', 23: '#9fd763', 25: '#abde6b', 28: '#b7e574', 7: '#4a8f3a'}, '#b7e574'),
  WATER: ramp({16: '#7db8e0', 18: '#9ccbea', 20: '#c2e1f3'}, '#9ccbea'),
  BIRD: ramp({}, '#4a4038'),
}
def layer(classes):
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); p = o.load()
    for y in range(H):
        for x in range(W):
            if C[y][x] in classes: p[x, y] = DAY[C[y][x]](I[y][x])
    return o
L = {'sky': layer({SKY, BIRD}), 'tree': layer({TREE}), 'house': layer({HSE, ROOF}), 'win': layer({WIN}), 'lawn': layer({LAWN, WATER})}
# ---- blossom, on the lighter leaves, in clusters ----
rnd = random.Random(1813)
def vnoise(seed, cell):
    r = random.Random(seed); gw, gh = W // cell + 3, H // cell + 3; g = [[r.random() for _ in range(gw)] for _ in range(gh)]
    def f(x, y):
        u, v = x / cell, y / cell; x0, y0 = int(u), int(v); a, b = u - x0, v - y0; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
        return (g[y0][x0] * (1 - a) + g[y0][x0 + 1] * a) * (1 - b) + (g[y0 + 1][x0] * (1 - a) + g[y0 + 1][x0 + 1] * a) * b
    return f
def bloom(seed, lo, hi):
    n = vnoise(seed, 7); o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); p = o.load(); r = random.Random(seed)
    for y in range(H):
        for x in range(W):
            if C[y][x] != TREE or y > 205 or I[y][x] < 2 or I[y][x] in (4, 7, 9, 11): continue
            if 60 < x < 100 and y > 150: continue                       # the far trees are only trees
            v = n(x, y)
            if lo <= v < hi and r.random() < .8:
                white = x > 180                                          # the may by the house is white, the great tree pink
                i = I[y][x]; p[x, y] = hx(('#dfe8d8' if i < 4 else '#f4f8ee' if i < 6 else '#ffffff') if white else ('#e58fae' if i < 4 else '#f5b7cb' if i < 6 else '#fde3ec'))
    return o
L['bloom1'] = bloom(5, .5, .62); L['bloom2'] = bloom(5, .62, 1)
# ---- flowers in the grass: specks far off, whole flowers near ----
def flowers(seed, kinds, n):
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); p = o.load(); r = random.Random(seed); put = 0
    while put < n:
        y = int(214 + (H - 214) * r.random() ** .8); x = r.randrange(2, W - 2)
        if C[y][x] != LAWN or C[y - 1][x] != LAWN: continue
        k = r.choice(kinds); near = (y - 214) / (H - 214); put += 1
        if near < .45: p[x, y] = hx(k[0])
        elif near < .78:
            p[x, y] = hx(k[0])
            if r.random() < .6: p[x + r.choice((-1, 1)), y] = hx(k[0])
            if r.random() < .5: p[x, y - 1] = hx(k[1])
        else:                                                           # among the blades: a flower on its stalk
            for d in range(1, r.randrange(3, 7)):
                if y - d > 214: p[x, y - d] = hx('#3f8236')
            t = y - d - 1; p[x, t] = hx(k[1]); p[x - 1, t] = p[x + 1, t] = p[x, t - 1] = hx(k[0])
            if k[2]: p[x, t + 1] = hx(k[0])
    return o
DAISY, BUTTER, PINK, DAFF = ('#ffffff', '#ffe04a', 0), ('#ffe04a', '#ffc21f', 0), ('#f7a6c0', '#fde3ec', 0), ('#ffe04a', '#ff9d1f', 1)
L['flow1'] = flowers(11, [DAISY, DAISY, BUTTER], 150); L['flow2'] = flowers(12, [BUTTER, PINK, DAFF, DAISY], 150)
def bluebells():
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); p = o.load(); n = vnoise(9, 6); r = random.Random(9)
    for y in range(206, 262):
        for x in range(W):
            if C[y][x] != LAWN: continue
            edge = max(0, 1 - (x - 0) / 78) if x < 100 else max(0, (x - 176) / 40); fall = 1 - (y - hz[x]) / (34 if x < 100 else 46)
            if edge <= 0 or fall <= 0: continue
            if n(x, y) * edge ** .5 * fall ** .6 > .3 and r.random() < .55: p[x, y] = hx(r.choice(['#6f7fe0', '#8795ee', '#5a64cc', '#9aa6f4']))
    return o
L['flow3'] = bluebells()
# ---- two small people, walking in the park ----
KEY = {'K': '#1d1a20', 'k': '#34303a', 'N': '#27375c', 'n': '#3a4f7c', 'S': '#f2c9a8', 'H': '#5a3a22', 'W': '#ffffff', 'w': '#e9e4f2', 'P': '#f6b6cc', 'p': '#e38fb0', 'Y': '#f0d68a', 'y': '#cfae5c', 'U': '#d9c79a', 'R': '#c2465a', 'T': '#7a5a3a'}
PAIR = [
 "....pPPPp........",
 "..pPPPPPPPp......",
 ".pPPpPPPpPPp.....",
 ".p..p.T.p..p.KKK.",
 "......T......KKK.",
 "....YYT......KKK.",
 "...YYYY.....KKKKK",
 "...RyYS......HSS.",
 "....HSS......HSS.",
 "....WWT.....WNNW.",
 "...WWWWS...NNNNN.",
 "...wWWW....NNNNNN",
 "...wWWW...SNNNNnN",
 "...wWWWW...NNNNnS",
 "..wwWWWW...NNNNn.",
 "..wWWWWW...NNNNN.",
 "..wWWWWWW...UU.U.",
 ".wwWWWWWW...UU.U.",
 ".wWWWWWWW...KK.K.",
 ".wwwWWWWW...KK.KK",
]
def sprite(rows):
    o = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); p = o.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.': p[x, y] = hx(KEY[ch])
    return o
L['pair'] = sprite(PAIR); L['lady'] = sprite([r[:10] for r in PAIR])
if __name__ == '__main__':
    for k, v in L.items(): v.save(G + 'tt_' + k + '.png', optimize=True)
    print({k: os.path.getsize(G + 'tt_' + k + '.png') for k in L})
    if len(sys.argv) > 2 and sys.argv[1] == 'preview':
        o = im.convert('RGBA')
        for k in ['sky', 'tree', 'house', 'win', 'lawn', 'bloom1', 'bloom2', 'flow1', 'flow2', 'flow3']: o.alpha_composite(L[k])
        o.alpha_composite(L['pair'], (64, 226)); o.save(sys.argv[2]); o.resize((W * 3, H * 3), Image.NEAREST).save(sys.argv[2].replace('.png', '_3.png'))
