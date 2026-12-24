#!/usr/bin/env python3
"""Pictures for Chapters XI to XV, all of them cut, joined and re-coloured out of pictures the project already has. Nothing here is bought.
Reads assets/raw/art and game/assets/img, writes game/assets/img: mn_ Rosings, pn_ the pane, pl_ the plan, se_ the sea, fi_ the fishing."""
import os
import numpy as np
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art"); G = os.path.join(R, "game/assets/img")
def op(n):
    p = os.path.join(A, n + ".png"); return Image.open(p if os.path.exists(p) else os.path.join(G, n + ".png")).convert("RGBA")
def save(im, n): im.save(os.path.join(G, n + ".png"), optimize=True); print(n, im.size)
crop = lambda im: im.crop(im.getbbox())
def cut(im, *polys):  # only what lies inside the outlines
    m = Image.new("L", im.size); d = ImageDraw.Draw(m)
    for p in polys: d.polygon(p, fill=255)
    a = np.array(im); a[..., 3] = np.minimum(a[..., 3], np.array(m)); return Image.fromarray(a)
def tone(im, k, col, gain=1.0, off=0):  # k: how far towards one colour, keeping light and dark
    a = np.array(im).astype(float); l = a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
    for i in range(3): a[..., i] = np.clip((a[..., i] * (1 - k) + l * col[i] * k) * gain + off, 0, 255)
    return Image.fromarray(a.astype("uint8"))
up = lambda im, s: im.resize((round(im.width * s), round(im.height * s)), Image.NEAREST)

# ---- XI: the table at Rosings, by candle-light. Its middle (185 to 219) goes on as long as wanted
save(tone(op("hs_dining"), .68, (1.42, 1.0, .58), 1.5, 5), "mn_table")
h = crop(cut(op("sx_dhands_1"), [(0, 0), (66, 0), (66, 54), (44, 62), (44, 128), (0, 128)])); save(h, "mn_hand")  # an open hand, put out for the salt
save(crop(op("k_fan_1")), "mn_fan"); save(crop(op("k_card_1")), "mn_slip")
w = op("sx_window_a").crop((44, 44, 176, 350)); save(tone(w, .5, (1.25, 1.02, .8), 1.1), "mn_window")
save(crop(op("gr_arm_0")), "mn_arm")

# ---- XII: the window with the eight panes, and its woodwork for the close view
save(op("sx_window_a"), "pn_window")

# ---- XIII: her two hands, holding the paper
j = op("i_jletter")
save(cut(j, [(51, 197), (41, 205), (36, 215), (30, 235), (29, 243), (34, 262), (41, 277), (30, 281), (27, 292), (32, 300), (32, 312), (23, 340), (13, 364), (5, 384), (66, 384), (70, 360), (75, 335), (79, 308), (85, 302), (82, 294), (80, 287), (74, 283), (77, 268), (76, 250), (73, 228), (73, 210), (71, 203), (66, 202), (61, 207), (61, 222), (59, 233), (57, 241), (52, 233), (47, 222), (46, 213), (52, 203)]).crop((0, 190, 90, 384)), "pl_hand_l")
save(cut(j, [(135, 127), (138, 123), (143, 124), (150, 129), (148, 118), (155, 114), (170, 118), (184, 125), (199, 160), (206, 157), (213, 162), (214, 169), (216, 169), (216, 237), (190, 207), (180, 206), (180, 195), (183, 184), (172, 174), (160, 151), (145, 142), (138, 137)]).crop((130, 108, 216, 240)), "pl_hand_r")

# ---- XIV: a street with the sea stood up at the end of it
st = tone(op("nd_street"), .55, (.62, 1.02, 1.0), 1.05); save(st, "se_street")
sk = op("run_sky").crop((60, 0, 432, 62)); wall = up(sk.transpose(Image.FLIP_TOP_BOTTOM), 1)
a = np.array(wall.resize((372, 186), Image.NEAREST)).astype(float); l = a[..., :3].mean(2) / 255; c0, c1, c2 = np.array([10, 38, 48.]), np.array([44, 106, 112.]), np.array([150, 200, 190.])
t = np.clip((l - .33) / .5, 0, 1)[..., None]; a[..., :3] = np.where(t < .6, c0 + (c1 - c0) * t / .6, c1 + (c2 - c1) * (t - .6) / .4); save(Image.fromarray(a.astype("uint8")), "se_wall")
e = op("longbourn_ext"); hs = cut(e, [(57, 178), (60, 172), (71, 156), (74, 154), (73, 143), (75, 138), (75, 132), (81, 132), (82, 137), (84, 141), (83, 151), (96, 151), (105, 148), (112, 149), (110, 142), (109, 139), (111, 133), (119, 133), (121, 141), (120, 148), (150, 146), (149, 141), (151, 134), (158, 134), (160, 144), (164, 146), (163, 132), (165, 129), (166, 122), (173, 122), (175, 132), (174, 145), (183, 176), (182, 206), (189, 211), (189, 232), (170, 240), (57, 238)])
b = np.array(hs).astype(float); red = (b[..., 0] > b[..., 1] * 1.18) & (b[..., 0] > 60); l = b[..., 0] * .3 + b[..., 1] * .59 + b[..., 2] * .11
for i, k in enumerate((1.75, 1.42, .55)): b[..., i] = np.where(red, np.clip(l * k + 14, 0, 255), b[..., i])
for _ in range(3):  # the pale sky that clung to its edges
    al = b[..., 3] > 0; edge = al & ~(np.roll(al, 1, 0) & np.roll(al, -1, 0) & np.roll(al, 1, 1) & np.roll(al, -1, 1)); b[..., 3] = np.where(edge & (b[..., :3].min(2) > 118) & (b[..., 1] >= b[..., 0] - 6), 0, b[..., 3])
save(crop(Image.fromarray(b.astype("uint8"))), "se_house")

# ---- XV: fish, a hat, and the water at Pemberley
T = [(27, 50), (30, 45), (38, 43), (47, 40), (55, 38), (68, 36), (80, 34), (90, 33), (95, 30), (101, 28), (106, 31), (110, 36), (122, 39), (130, 40), (138, 43), (146, 45), (153, 44), (158, 39), (163, 37), (170, 38), (170, 42), (166, 50), (167, 57), (170, 61), (170, 65), (164, 65), (158, 62), (152, 59), (145, 58), (140, 60), (139, 66), (131, 68), (124, 67), (112, 70), (100, 71), (85, 71), (72, 70), (58, 67), (50, 66), (40, 66), (32, 62), (28, 57)]
tr = crop(cut(op("sp_trout"), T)); save(tr, "fi_trout"); save(tone(tr, .55, (1.3, 1.0, .62), 1.1), "fi_trout2")
hat = cut(op("mm_f3_0"), [(21, 2), (30, 1), (39, 1), (46, 3), (46, 8), (45, 14), (50, 15), (52, 18), (51, 22), (47, 25), (37, 25), (32, 23), (29, 21), (19, 20), (16, 23), (13, 23), (12, 18), (15, 16), (20, 15), (26, 16), (27, 13), (25, 7)])
q = np.array(hat); yy, xx = np.mgrid[0:64, 0:64]; band = (yy > 14) & (yy < 21) & (xx > 27) & (xx < 45); q[..., 3] = np.where((q[..., 0] > q[..., 1] * 1.12) & (q[..., 0] > 40) & ~band, 0, q[..., 3]); hat = Image.fromarray(q)
save(crop(up(tone(hat, .75, (1.02, 1.0, .98), 1.05), 2)), "fi_hat")  # a gentleman's; somebody has lost it
# one that neither gentleman knows the name of: a trout as far as it goes, and then not
body = tr.crop((0, 0, 121, tr.height)); hd = tone(crop(h.crop((10, 0, 61, 47))), .55, (1.0, .97, .9), .95).rotate(-90, expand=True, resample=Image.NEAREST); hd = crop(hd); hd = hd.resize((round(hd.width * .8), round(hd.height * .8)), Image.NEAREST)
im = Image.new("RGBA", (114 + hd.width, max(tr.height, hd.height + 4))); im.alpha_composite(hd, (112, max(0, 26 - hd.height // 2))); im.alpha_composite(body, (0, 4)); save(crop(im), "fi_odd")
# the farther shore
land = op("run_sky").crop((178, 0, 394, 128)); a = np.array(land).astype(float); a[..., 0] = a[..., 0] * 1.10 + 8; a[..., 1] = a[..., 1] * 1.05 + 4; a[..., 2] *= .93; land = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
hh = np.array(op("rn_house").crop((61, 18, 122, 64))); hh[27:33, 25:31, :3] = hh[27:33, 14:20, :3]; hh = Image.fromarray(hh)  # nobody has lit that window
wing = hh.crop((0, 0, 17, 46)); mid = hh.crop((0, 0, 55, 46)); house = Image.new("RGBA", (89, 46)); house.alpha_composite(wing, (0, 0)); house.alpha_composite(mid, (17, 0)); house.alpha_composite(hh.crop((38, 0, 55, 46)), (72, 0))
house = tone(house, .4, (1.22, 1.06, .8), 1.28); save(house, "fi_house")
lw, lh = land.size; sc2 = land.copy(); sc2.alpha_composite(house, (64, 58)); front = land.crop((0, 96, lw, lh)); fr = np.array(front)
for y in range(fr.shape[0]):  # the hedges come before the house
    for x in range(fr.shape[1]):
        if y < 14 and fr[y, x, :3].astype(int).sum() > 330: fr[y, x, 3] = 0
sc2.alpha_composite(Image.fromarray(fr), (0, 96)); save(sc2.crop((0, 0, 216, 120)), "fi_shore")
save(land.crop((0, 0, 216, 120)), "mn_lake")  # the same water without the house: Rosings has one too
bk = np.array(op("run_sky").crop((0, 122, 216, 160)))  # the grass they stand on
top = (np.sin(np.arange(216) * .19) * 2 + np.sin(np.arange(216) * .53) * 1.6 + 5).astype(int)
for x in range(216): bk[:top[x], x, 3] = 0
save(Image.fromarray(bk), "fi_bank"); save(op("mcp_attorney_3"), "fi_gard")
