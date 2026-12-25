#!/usr/bin/env python3
"""Nacht IX: Miss Bingley at four stages of folding, put together from her own portrait, for edit_art.py (assets/art25_manifest.json) to repaint.
Thirteen folds: eight from below, then five from above, till there is only the strip with the eyes in it, upon the rest of her."""
import os
from PIL import Image, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); im = Image.open(os.path.join(R, "assets/raw/art/v_MISSB_rest.png")).convert("RGBA").crop((0, 0, 128, 128))
N, EYES = 14, 5; cut = [round(i * 128 / N) for i in range(N + 1)]; order = list(range(N - 1, EYES, -1)) + list(range(0, EYES))
def stage(n):
    done = set(order[:n]); out = Image.new("RGBA", (128, 128)); y = 128
    for i in range(N - 1, -1, -1):
        s = im.crop((0, cut[i], 128, cut[i + 1])); j = N - 1 - i
        if i in done:
            s = s.resize((128, 4), Image.NEAREST); s = ImageEnhance.Brightness(s).enhance(1.12 if j % 2 else .78); px = s.load()
            for x in range(128):
                if px[x, 3][3]: px[x, 3] = (30, 14, 14, 255)
        y -= s.height; out.alpha_composite(s, (max(0, 2 if j % 2 else 0) if i in done else 0, y))
    return out
if __name__ == "__main__":
    for k, n in enumerate((3, 6, 9, 13)): stage(n).save(os.path.join(R, "assets/raw/fold/s%d.png" % k))
