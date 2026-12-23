#!/usr/bin/env python3
"""The things in the keepsake drawer: assets/raw/art/k_*.png (assets/art16_manifest.json) -> assets/raw/art/keep_<game>.png, 104 square.
Each has a clear margin. Where a thing only just reached the side of its picture, its outline is closed."""
import numpy as np
from PIL import Image
R = "assets/raw/art/"
PICK = {"teacoffee": "k_cupb_0", "yesmama": "k_saltsb_1", "matchmaking": "k_fanb_3", "tableau": "k_carpetb_1", "parlour": "k_handleb_1", "meadow": "k_bootb_1", "sash": "k_catchb_2",
        "devotions": "k_pen_1", "needle": "k_pins_0", "reel": "k_rose_0", "sitting": "k_candleb_2", "corner": "k_card_3", "lamp": "k_snuffersb_3", "everybody": "k_glassb_0",
        "soup": "k_boneb_1", "ceremonies": "k_gloveb_0", "list": "k_listb_3"}
def islands(on):  # the size of the piece each pixel belongs to
    h, w = on.shape; lab = np.zeros((h, w), int); size = [0]
    for y in range(h):
        for x in range(w):
            if on[y, x] and not lab[y, x]:
                size.append(0); n = len(size) - 1; todo = [(y, x)]; lab[y, x] = n
                while todo:
                    j, i = todo.pop(); size[n] += 1
                    for b in range(max(0, j - 1), min(h, j + 2)):
                        for a in range(max(0, i - 1), min(w, i + 2)):
                            if on[b, a] and not lab[b, a]: lab[b, a] = n; todo.append((b, a))
    return np.array(size)[lab]
for game, name in PICK.items():
    a = np.asarray(Image.open(R + name + ".png").convert("RGBA")).copy(); a[a[..., 3] < 110] = 0; a[a[..., 3] > 0, 3] = 255
    small = islands(a[..., 3] > 0); a[(small > 0) & (small < 7)] = 0                                # specks
    q = np.zeros((104, 104, 4), "uint8"); q[4:100, 4:100] = a; on = q[..., 3] > 0
    edge = np.zeros((104, 104), bool); edge[4:100, 4] = edge[4:100, 99] = edge[4, 4:100] = edge[99, 4:100] = True
    for y, x in zip(*np.where(edge & on)):
        if q[y, x, :3].astype(int).sum() < 150: continue
        for j, i in ((y, x - 1), (y, x + 1), (y - 1, x), (y + 1, x)):
            if not (4 <= j < 100 and 4 <= i < 100): q[j, i] = (26, 18, 14, 255)
    ys, xs = np.where(q[..., 3] > 0); dy, dx = round(51.5 - (ys.min() + ys.max()) / 2), round(51.5 - (xs.min() + xs.max()) / 2)
    q = np.roll(q, (dy, dx), (0, 1)); Image.fromarray(q).save(R + f"keep_{game}.png"); print(game, xs.min() + dx, ys.min() + dy, xs.max() + dx, ys.max() + dy)
# the card is out of Lady Lucas's own pack, as it is seen in the game, put in a little crooked
c = Image.open("game/assets/img/lu_back.png").convert("RGBA"); q = Image.new("RGBA", (104, 104)); q.paste(c, ((104 - c.width) // 2, (104 - c.height) // 2))
q = q.resize((832, 832), Image.NEAREST).rotate(-9, Image.NEAREST).resize((104, 104), Image.BOX); a = np.asarray(q).copy(); a[..., 3] = np.where(a[..., 3] > 127, 255, 0); a[a[..., 3] == 0] = 0
Image.fromarray(a).save(R + "keep_lucas.png")
