"""The hand that the lawn puts in at the window, with the rest of its arm: it used to end at the wrist. The arm is grown out of the wrist's own painted
roots, thickening as it goes, and is long enough to go down behind the sill however high the hand is.   python3 tools/make_root_arm.py"""
import math
from PIL import Image
im = Image.open('game/assets/img/sash_root.png').convert('RGBA'); P = im.load(); W, H = im.size; CUT, LONG, WIDE = 92, 180, 128; dx = (WIDE - W) // 2
out = Image.new('RGBA', (WIDE, CUT + LONG)); Q = out.load()
span = lambda y: (lambda xs: (min(xs), max(xs)))([x for x in range(30, W) if P[x, y][3] > 128])
for y in range(CUT):
    for x in range(W):
        if P[x, y][3] > 128: Q[x + dx, y] = P[x, y]
a, b = span(CUT - 1); cx, half = (a + b) / 2 + dx, (b - a + 1) / 2; lo, hi = 62, CUT - 1; row, step = hi, -1
for j in range(LONG):
    y = CUT + j; row += step
    if row <= lo or row >= hi: step = -step
    seg = (hi - row) if step < 0 else (row - lo); s0, s1 = span(row); flip = (j // (hi - lo)) % 2
    c = cx + 9 * math.sin(j / 46) + 1.6 * math.sin(j / 11 + 1); w = half * (1 + j / LONG * .75) + .8 * math.sin(j / 7) + .5 * math.sin(j / 3.1)
    for x in range(round(c - w), round(c + w) + 1):
        u = (x - (c - w)) / (2 * w); u = 1 - u if flip else u; sx = round(s0 + u * (s1 - s0)); p = P[sx, row]
        if p[3] < 128: p = P[max(s0 + 2, min(s1 - 2, sx)), row]
        edge = x == round(c - w) or x == round(c + w); k = .32 if edge else 1 - .35 * j / LONG     # darker as it goes away down the wall
        if p[3] > 128: Q[x, y] = (int(p[0] * k), int(p[1] * k), int(p[2] * k), 255)
# side roots, leaving the arm here and there
for j, s, n in ((14, -1, 9), (38, 1, 12), (66, -1, 11), (92, 1, 9), (120, -1, 13), (146, 1, 10)):
    y = CUT + j; xs = [x for x in range(WIDE) if Q[x, y][3]]; x = min(xs) if s < 0 else max(xs)
    for i in range(n):
        X, Y = x + s * round(i * .75), y + round(i * .7 + 1.2 * math.sin(i))
        if 0 <= X < WIDE and Y < CUT + LONG and not Q[X, Y][3]:
            Q[X, Y] = (74, 88, 88, 255) if i < n * .6 else (40, 46, 44, 255)
            if Y + 1 < CUT + LONG and not Q[X, Y + 1][3]: Q[X, Y + 1] = (12, 13, 12, 255)
out.save('game/assets/img/sash_rootarm.png')
