#!/usr/bin/env python3
"""contact sheet: sheet.py out.png scale img1 img2 ..."""
import sys
from PIL import Image, ImageDraw
out, sc = sys.argv[1], int(sys.argv[2]); fs = sys.argv[3:]
ims = [Image.open(f).convert("RGBA") for f in fs]
W = sum(i.width*sc for i in ims) + 6*(len(ims)+1); H = max(i.height*sc for i in ims) + 20
c = Image.new("RGBA", (W, H), (60, 60, 70, 255)); d = ImageDraw.Draw(c); x = 6
for f, i in zip(fs, ims):
    c.alpha_composite(i.resize((i.width*sc, i.height*sc), Image.NEAREST), (x, 16)); d.text((x, 2), f.split('/')[-1][:28], fill="white"); x += i.width*sc + 6
c.save(out)
