#!/usr/bin/env python3
"""The candles of the lists and results, and Miss de Bourgh's three: from a candle painted long ago (assets/raw/art/candle_0.png), lit and put out."""
import os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
c = Image.open(R + '/assets/raw/art/candle_0.png').convert('RGBA').crop((3, 12, 32, 60))  # 29 x 48
c.save(R + '/game/assets/img/cnd_on.png')
o = c.copy(); px = o.load()
for y in range(0, 5):  # the flame; the wick is left, black
    for x in range(o.width): px[x, y] = (0, 0, 0, 0)
for y in (5, 6):
    for x in range(o.width):
        if px[x, y][3] > 40: px[x, y] = (34, 28, 26, 255)
for y in range(7, o.height):  # cold wax and brass, with no light on them
    for x in range(o.width):
        r, g, b, a = px[x, y]
        if a: m = (r + g + b) // 3; px[x, y] = (int((r * .55 + m * .45) * .62), int((g * .55 + m * .45) * .64), int((b * .55 + m * .45) * .74), a)
o.save(R + '/game/assets/img/cnd_off.png')
print('candles', c.size)
