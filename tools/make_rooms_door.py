#!/usr/bin/env python3
"""The last of The Repeating Rooms, made from the painting of the rooms itself (g_rooms and the two pictures of Nacht's in which the same person has come nearer).
pr_door: the leaf alone, the size of the painted doorway, in the colours of the wall it hangs in. pr_far: the farthest room with nobody in it.
pr_mid, pr_near: the person, as painted, by himself."""
import os, random
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); I = os.path.join(R, "game/assets/img"); N = os.path.join(R, "game/assets/nacht"); A = os.path.join(R, "assets/raw/art")
g = Image.open(I + "/g_rooms.png").convert("RGB"); r1 = Image.open(N + "/n_rooms1.png").convert("RGB"); r2 = Image.open(N + "/n_rooms2.png").convert("RGB")
def save(im, n): im.save(os.path.join(I, n + ".png"), optimize=True); print(n, im.size, os.path.getsize(os.path.join(I, n + ".png")))
# the far room, empty: each row of the lit wall is filled from what of it can be seen in that row
b = (99, 108, 120, 145); p = g.copy(); q = p.load(); s = r1.load()
lum = lambda c: sum(c)
for y in range(111, 142):                                                                # each row of the lit wall, from what of it can be seen beside him
    seen = sorted((s[x, y] for x in range(103, 116) if min(s[x, y][:3]) > 40), key=lum) or sorted((q[x, y] for x in range(103, 116) if min(q[x, y][:3]) > 40), key=lum)
    c = seen[len(seen) // 2]
    for x in range(103, 115): k = -9 if x in (103, 114) else 5 if (x + y * 3) % 11 == 0 else 0; q[x, y] = tuple(max(0, v + k) for v in c)
save(p.crop(b), "pr_far")
# himself
INK = (6, 6, 10, 255)
def cut(im, hull, holes=(), lum=24):
    m = Image.new("1", im.size); d = ImageDraw.Draw(m); d.polygon(hull, fill=1)
    for h in holes: d.polygon(h, fill=0)
    o = Image.new("RGBA", im.size); l = o.load(); a = im.load(); k = m.load()
    for y in range(im.height):
        for x in range(im.width):
            if k[x, y] and max(a[x, y]) <= lum: l[x, y] = INK
    return o
m = cut(r1, [(105, 114), (113, 114), (114, 122), (111, 126), (107, 126), (107, 142), (109, 146), (109, 152), (106, 153), (105, 142), (103, 132), (103, 142), (104, 158), (103, 168), (106, 171), (98, 171), (98, 162), (97, 150), (97, 146), (96, 156), (93, 163), (92, 170), (94, 172), (87, 172), (86, 166), (89, 158), (89, 146), (91, 130), (94, 126), (100, 120), (105, 120)])
save(m.crop(m.getbbox()), "pr_mid")
# the doorway cut off his back and his heel in the painting. He has the rest of them here
n = cut(r2, [(60, 54), (158, 54), (158, 222), (62, 222)], [[(60, 95), (85, 96), (94, 86), (97, 100), (98, 176), (96, 200), (60, 200)], [(60, 201), (134, 201), (134, 222), (60, 222)], [(60, 50), (158, 50), (158, 54), (60, 54)], [(155, 50), (159, 50), (159, 222), (155, 222)], [(136, 55), (159, 55), (159, 76)]], 17); w = Image.new("RGBA", (180, 384)); w.paste(n, (0, 0)); d = ImageDraw.Draw(w)
d.polygon([(112, 56), (122, 52), (134, 52), (146, 58), (156, 69), (162, 84), (165, 108), (166, 140), (164, 170), (165, 194), (162, 199), (160, 195), (157, 200), (154, 197), (150, 199), (150, 60)], fill=INK)
d.polygon([(128, 54), (146, 58), (158, 74), (150, 82), (130, 70)], fill=INK)
d.polygon([(152, 194), (161, 194), (160, 206), (161, 219), (146, 219), (149, 214), (154, 209)], fill=INK)
l = w.load()                                                                                        # lines of the room that show through between his arms
g0 = g.load()
for _ in range(2):
    for y in range(80, 200):
        for x in range(90, 136):
            if l[x, y][3] and max(g0[x, y]) <= 24 and sum(1 for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if l[x + i, y + j][3]) < 2: l[x, y] = (0, 0, 0, 0)
# and nothing that is not joined to him
todo = {(x, y) for x in range(180) for y in range(384) if l[x, y][3]}; best = []
while todo:
    st = [todo.pop()]; c = [st[0]]
    while st:
        x, y = st.pop()
        for k in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if k in todo: todo.remove(k); st.append(k); c.append(k)
    if len(c) > len(best): best = c
v = Image.new("RGBA", w.size); vl = v.load()
for k in best: vl[k] = INK
save(v.crop(v.getbbox()).transpose(Image.FLIP_LEFT_RIGHT), "pr_near")                                 # turned about, so that it is his face that comes to the gap
# the leaf of the door, without its frame, the size of the painted doorway; and the wall's own green upon it, as the panels have
d = Image.open(A + "/pr_door.png").convert("RGB").crop((12, 12, 117, 256)); LW, LH = 98, 180
d = d.resize((LW, LH), Image.BOX); q = d.load(); RAMP = [(14, 13, 15), (30, 29, 28), (46, 46, 41), (62, 64, 55), (80, 83, 71), (100, 100, 84), (124, 116, 94)]
for y in range(LH):
    for x in range(LW):
        r, gg, bb = q[x, y]; v = (r * .5 + gg * .4 + bb * .1) / 150
        if x > 84 and 104 < y < 134 and r > 110 and gg > 84: continue                                 # the brass stays brass
        q[x, y] = RAMP[max(0, min(len(RAMP) - 1, int(v * 6.2 + ((x + y) % 2) * .35)))]
save(d, "pr_door")
