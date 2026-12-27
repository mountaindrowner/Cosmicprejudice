#!/usr/bin/env python3
"""The twelve pictures of assets/art29_manifest.json (letters and rooms the story had used too often), from assets/raw/art into the game.
Two things are done to them here: the sun on the spring carpet is brought down from acid yellow, and the back of the plan is made from its front."""
import os, sys
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art/"); G = os.path.join(R, "game/assets/img/")
NAMES = "lt_darcy lt_plan lt_lydia lt_jane lt_terms lt_gard lambton_inn lucas_lodge lb_evening lb_spring lib_night pem_after".split()
def save(a, name): Image.fromarray(a.clip(0, 255).astype(np.uint8)).quantize(160, dither=Image.Dither.NONE).save(G + name + ".png", optimize=True)
for n in NAMES:
    if not os.path.exists(A + n + ".png"): print("no", n); continue
    a = np.array(Image.open(A + n + ".png").convert("RGB")).astype(float)
    if n == "lb_spring":
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; y = np.arange(384)[:, None]
        x = np.arange(216)[None]; sun = ~((x > 116) & (x < 149) & (y > 218) & (y < 244)) & (y > 195) & (g > 185) & (r > 180) & (np.minimum(r, g) - b > 62)
        l = (r + g) / 2 / 253; a[sun] = np.stack([l * 232, l * 219, l * 172], -1)[sun]  # sunlight on a green-grey carpet; the daffodils are as yellow as they please
        print("sunlit", int(sun.sum()))
    save(a, n)
    if n == "lt_plan":
        paper, crease = np.array([236, 228, 204.]), np.array([207, 192, 167.]); b = a.copy(); b[69:201, 36:187] = paper
        for x in range(36, 187):
            if (np.abs(a[[60, 62, 64, 66, 203, 206, 209], x] - crease).sum(-1) < 40).sum() >= 4: b[69:201, x] = crease
        for y in range(69, 201):
            if (np.abs(a[y, [30, 32, 34]] - crease).sum(-1) < 40).sum() >= 2: b[y, 36:187] = crease
        save(b, "lt_back")
