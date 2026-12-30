#!/usr/bin/env python3
"""How deep the mud must be, at each point of the drawing-room at Netherfield, before that point is under it: game/assets/nacht/n_mudmap.png.
The floor is under it at once (a little unevenly, so that it gathers in pools before it is everywhere); a thing that stands on the floor is
covered from its own foot upwards, and the farther off it stands the slower. The mud is then level, and goes behind and in front of the furniture as it should.
Red: a quarter of a centimetre to each step; 255 is never. Also the hands, at the size hands are in that room. Run by tools/build_nacht.py."""
import os, math, random
from PIL import Image, ImageDraw, ImageEnhance, ImageChops
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(R, "game/assets/nacht"); I = os.path.join(R, "game/assets/img")
W, H = 216, 384
def lin(pts):
    def f(x):
        if x <= pts[0][0]: return pts[0][1]
        for (a, b), (c, d) in zip(pts, pts[1:]):
            if x <= c: return b + (d - b) * (x - a) / max(1e-6, c - a)
        return pts[-1][1]
    return f
size = lambda y: .42 + .0022 * (y - 190)                       # picture points to a centimetre, for what stands at y on the floor
WALL = lin([(0, 197), (28, 197), (56, 192), (128, 187), (150, 194), (164, 207), (182, 209), (190, 213), (216, 224)])
# each: where its foot is, and the whole shape of it. From the back of the room to the front
THINGS = [
  ("candle table", lin([(0, 208)]), [[(121, 148), (143, 148), (147, 182), (143, 187), (137, 189), (137, 204), (143, 210), (124, 210), (130, 204), (130, 189), (122, 186)]]),
  ("left tea table", lin([(0, 233)]), [[(2, 205), (8, 201), (12, 196), (17, 196), (20, 201), (30, 203), (32, 208), (30, 213), (20, 217), (6, 215)]]),
  ("sofa", lin([(27, 224), (34, 227), (46, 238), (52, 238), (123, 219), (127, 218)]), [
     [(28, 188), (34, 184), (60, 176), (75, 173), (105, 174), (108, 178), (127, 187), (128, 192), (125, 196), (126, 219), (123, 219), (122, 214), (52, 231), (51, 238), (47, 238), (46, 231), (36, 219), (36, 227), (33, 227), (33, 207), (28, 197)]]),
  ("tea table", lin([(83, 261), (87, 261), (109, 279), (113, 279), (152, 262), (157, 262)]), [
     [(82, 231), (90, 226), (106, 223), (108, 219), (112, 216), (118, 214), (124, 216), (131, 212), (138, 217), (140, 222), (147, 224), (158, 232), (158, 236), (143, 242), (138, 253), (134, 253), (124, 248), (112, 254), (104, 247), (95, 250), (90, 241), (82, 236)],
     [(83, 236), (87, 238), (87, 261), (83, 261)], [(109, 252), (113, 252), (113, 279), (109, 279)], [(152, 237), (156, 236), (156, 262), (152, 262)]]),
  ("far chair", lin([(6, 270), (11, 277), (16, 277), (24, 294), (32, 294), (33, 272), (58, 262)]), [
     [(5, 215), (13, 217), (22, 226), (27, 233), (28, 227), (40, 226), (41, 229), (36, 236), (36, 239), (50, 238), (53, 244), (58, 244), (58, 247), (61, 248), (62, 256), (55, 262), (45, 268), (36, 270), (32, 275), (31, 291), (28, 294), (25, 294), (25, 276), (17, 264), (15, 276), (11, 277), (11, 250), (6, 246)]]),
  ("near chair", lin([(36, 312), (42, 312), (58, 335), (64, 335), (66, 312), (90, 312), (98, 300)]), [
     [(34, 246), (44, 249), (54, 256), (60, 262), (62, 257), (69, 255), (74, 256), (74, 263), (78, 267), (88, 271), (94, 274), (97, 277), (96, 281), (90, 283), (98, 284), (98, 308), (66, 312), (64, 335), (59, 335), (59, 313), (44, 296), (42, 312), (37, 312), (37, 262)]]),
  ("near sofa", lin([(126, 313), (130, 313), (157, 340), (163, 340), (176, 334), (216, 350)]), [
     [(127, 269), (133, 267), (146, 275), (149, 271), (158, 270), (172, 262), (190, 257), (200, 252), (216, 247), (216, 350), (163, 325), (163, 340), (157, 340), (157, 318), (131, 302), (130, 313), (126, 313)]]),
  ("near round table", lin([(76, 338), (100, 332), (126, 338)]), [[(76, 292), (84, 286), (92, 280), (98, 284), (112, 284), (124, 290), (126, 296), (122, 306), (106, 313), (106, 324), (121, 343), (108, 338), (100, 330), (92, 338), (80, 345), (94, 324), (94, 313), (80, 306)]]),
  ("near candle table", lin([(174, 338), (180, 338), (200, 350), (216, 350)]), [[(174, 277), (190, 268), (199, 262), (201, 234), (212, 234), (216, 262), (216, 296), (204, 300), (204, 350), (200, 350), (200, 299), (180, 288), (180, 338), (176, 338)]]),
]
def make():
    random.seed(4); T = [[0.0] * W for _ in range(H)]
    pools = [(random.uniform(0, W), 196 + 190 * random.random() ** 1.4, random.uniform(12, 30)) for _ in range(26)]                 # where it gathers first; rounder than they look, since the floor lies away from us
    for y in range(H):
        for x in range(W):
            w = WALL(x)
            if y < w: T[y][x] = (w - y) / size(w)
            else: n = min(math.hypot(x - a, (y - b) * 1.9) / r for a, b, r in pools); T[y][x] = max(.25, .4 + n * 3.2 + .5 * math.sin(x * .55 + y * .3) * math.sin(y * .7 - x * .2))   # it lies in pools, at first
    for name, foot, shapes in THINGS:
        m = Image.new("1", (W, H)); d = ImageDraw.Draw(m)
        for s in shapes: d.polygon(s, fill=1)
        p = m.load()
        for y in range(H):
            for x in range(W):
                if p[x, y]: f = foot(x); T[y][x] = max(.25, (f - y) / size(f))
    im = Image.new("L", (W, H)); im.putdata([min(255, int(v * 4)) for r in T for v in r]); return im
# ---------- the breakfast-room at Longbourn, for the sea (n_seamap.png: half a centimetre to each step) ----------
SIZE2 = lambda y: max(.3, .53 + .0032 * (y - 233))
WALL2 = lin([(0, 191), (40, 186), (66, 181), (100, 181), (112, 184), (158, 198), (172, 199), (182, 205), (216, 221)])
SIDE = lin([(28, 233), (124, 333), (205, 290)])                 # where the floor is, under the edge of the table
ROOM2 = [
  ("sideboard", lin([(110, 185), (150, 202), (158, 199)]), [[(110, 136), (128, 140), (159, 150), (158, 199), (150, 201), (149, 186), (124, 178), (115, 173), (113, 185), (110, 185)]], 0),
  ("grate", lin([(189, 206), (214, 221)]), [[(189, 186), (214, 194), (214, 221), (205, 218), (189, 206)]], 0), ("logs", lin([(208, 238)]), [[(208, 222), (216, 220), (216, 238), (210, 236)]], 0),
  ("far chair, left", lin([(40, 212)]), [[(38, 170), (44, 164), (66, 163), (67, 170), (66, 188), (42, 190)]], 1),
  ("far chair, right", lin([(120, 222)]), [[(119, 173), (130, 171), (146, 178), (144, 208), (124, 200)]], 1),
  ("right chair", lin([(160, 247)]), [[(163, 199), (170, 190), (192, 200), (189, 232), (166, 222)]], 1),
  ("table", SIDE, [[(28, 194), (122, 271), (205, 240), (206, 246), (173, 258), (166, 279), (163, 279), (163, 271), (150, 262), (129, 280), (128, 333), (121, 333), (120, 279), (95, 253), (80, 257), (60, 240), (50, 215), (39, 206), (39, 233), (34, 233), (33, 202), (28, 198)]], 0),
  ("left chair", lin([(15, 275), (29, 286), (57, 275)]), [[(10, 199), (32, 211), (33, 233), (53, 240), (54, 250), (58, 275), (54, 275), (48, 256), (32, 262), (31, 286), (28, 286), (28, 254), (18, 259), (17, 275), (14, 273), (18, 250)]], 1),
  ("near chair", lin([(57, 318), (76, 335), (105, 321)]), [[(54, 233), (80, 251), (80, 270), (102, 283), (102, 292), (107, 320), (103, 320), (97, 306), (79, 312), (78, 335), (74, 335), (74, 296), (62, 302), (59, 318), (55, 318), (61, 288)]], 1),
  ("nearest chair", lin([(149, 330), (175, 350), (201, 336)]), [[(152, 292), (173, 282), (174, 264), (207, 252), (199, 296), (202, 336), (199, 336), (193, 304), (178, 310), (178, 350), (173, 350), (173, 310), (156, 304), (151, 330), (147, 330)]], 1),
]
ON_TABLE = [[(113, 191), (124, 193), (124, 212), (113, 212)], [(82, 197), (100, 197), (100, 210), (88, 211)], [(100, 212), (118, 212), (123, 224), (114, 227)], [(131, 209), (140, 209), (139, 217), (132, 217)], [(152, 228), (165, 228), (164, 238), (154, 238)], [(79, 217), (90, 217), (89, 226), (80, 226)], [(120, 240), (133, 240), (132, 250), (122, 250)], [(55, 195), (64, 196), (63, 203), (55, 203)], [(73, 201), (80, 201), (80, 209), (73, 209)]]
def sea():
    src = Image.open(os.path.join(I, "longbourn_breakfast.png")).convert("RGB").resize((W, H), Image.NEAREST).load(); T = [[0.0] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            w = WALL2(x); T[y][x] = (w - y) / SIZE2(w) if y < w else 0
    def shape(poly):
        m = Image.new("1", (W, H)); ImageDraw.Draw(m).polygon(poly, fill=1); p = m.load(); return [(x, y) for y in range(H) for x in range(W) if p[x, y]]
    def wood(x, y): r, g, b = src[x, y]; l = r + g + b; return l < 110 or l < 225 and r > g * 1.13 or r > g * 1.28 and r > b * 1.4          # and not what is seen between the bars of a chair
    for name, foot, shapes, bars in ROOM2:
        for s in shapes:
            for x, y in shape(s):
                if not bars or wood(x, y): f = foot(x); T[y][x] = max(0, (f - y) / SIZE2(f))
        if name == "table":
            for x, y in shape([(28, 194), (90, 183), (205, 240), (122, 270)]): T[y][x] = 74
            for s in ON_TABLE:
                pts = shape(s); f = max(y for _, y in pts)
                for x, y in pts:
                    if sum(src[x, y]) < 720: T[y][x] = 74 + (f - y) / .62                 # the cup, and not the cloth beside it
    im = Image.new("L", (W, H)); im.putdata([max(0, min(255, int(v * 2))) for r in T for v in r]); return im
def hands():
    """The hand from the meadows, with its arm, muddied, at the size a hand is on that carpet; leaning three ways, and a little row of them"""
    a = Image.open(os.path.join(I, "run_hand.png")).convert("RGBA"); a = a.crop((0, 0, a.width, 43)); out = []
    for k, turn in ((.66, -14), (.66, 4), (.66, 20), (.8, -8), (.8, 12), (.8, 26)):
        b = a.resize((a.width * 8, a.height * 8), Image.NEAREST).rotate(turn, Image.NEAREST, expand=True); b = b.crop(b.getbbox()); b = b.resize((max(1, round(b.width * k / 8)), max(1, round(b.height * k / 8))), Image.BOX); px = b.load()
        for y in range(b.height):
            for x in range(b.width):
                r, g, bl, al = px[x, y]
                if al < 150: px[x, y] = (0, 0, 0, 0); continue
                v = (r * .4 + g * .4 + bl * .2) / 255; v = min(1, max(0, (v - .26) * 1.7)); u = y / b.height; v *= 1 - .35 * u                      # wetter towards the elbow
                px[x, y] = (int(40 + 190 * v), int(29 + 158 * v), int(20 + 120 * v), 255)
        c = Image.new("RGBA", (b.width + 2, b.height + 2)); c.paste(b, (1, 1)); q = c.load(); al = c.getchannel("A").load()
        for y in range(c.height):
            for x in range(c.width):
                if not al[x, y] and any(0 <= x + i < c.width and 0 <= y + j < c.height and al[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = (12, 9, 7, 255)
        out.append(c)
    return out
if __name__ == "__main__":
    sea().save(os.path.join(O, "n_seamap.png"), optimize=True)
    m = make(); m.save(os.path.join(O, "n_mudmap.png"), optimize=True); hs = hands(); cw = max(h.width for h in hs); ch = max(h.height for h in hs)
    s = Image.new("RGBA", (cw * len(hs), ch))
    for i, h in enumerate(hs): s.paste(h, (i * cw + (cw - h.width) // 2, ch - h.height))
    s.save(os.path.join(O, "n_mudarms.png"), optimize=True); print("mud map; arms", len(hs), "of", (cw, ch))
