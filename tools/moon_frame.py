"""The long window at Netherfield, in layers. The painting (assets/art/moon_lawn.png) has its own window, seen at an angle, behind its own curtains.
This takes the glass out of it, so that the lawn can move behind, and lifts the lower sash off as a piece of its own, so that it can be raised:
   moon_room.png   the room: wall, curtains, sill, and the fixed upper sash; nothing where the glass was, nor where the lower sash stood
   moon_sash.png   the lower sash alone, where it stands when shut
   python3 tools/moon_frame.py"""
from PIL import Image
im = Image.open('assets/art/moon_lawn.png').convert('RGBA'); P = im.load(); W, H = im.size
def curtain(y):   # the first column that the curtain (or, low down, the stile) covers
    if y < 68: return 176
    if y < 85: return 177
    if y < 102: return 178
    if y < 160: return round(179 + (y - 102) * 5 / 48)
    return [x for top, x in LOW if y >= top][-1]
LOW = [(160, 183), (165, 185), (175, 186), (186, 187), (195, 188), (200, 189), (210, 190), (215, 191), (224, 192), (230, 193), (235, 194), (241, 195), (262, 194), (268, 193), (278, 192)]
line = lambda x0, y0, s: lambda x: round(y0 + (x - x0) * s)
UP = [(83, 114), (119, 151), (156, 999)]; LO = [(81, 112), (117, 150), (155, 999)]
ROWS = [(UP, line(83, 59, -.125), line(83, 107, -.053)), (UP, line(83, 111, -.07), lambda x: 159), (LO, lambda x: 165, line(81, 212, .065)), (LO, line(81, 216.4, .075), line(81, 266.6, .115))]
glass = set()
for cols, top, bot in ROWS:
    for a, b in cols:
        for x in range(a, min(b, 192)):
            for y in range(top(x), bot(x)):
                if x < min(190, curtain(y)): glass.add((x, y))
# the lower sash: from its top rail down to the foot of its bottom rail, between the jamb and the curtain
foot = line(81, 273.5, .115); sash = {(x, y) for x in range(75, 196) for y in range(160, foot(x) + 1) if x < curtain(y)}
keep = {(x, y) for x in range(70, 102) for y in range(266, 290) if x < 89 or (90 <= x < 101 and y >= 272)} | {(x, y) for x in range(171, 176) for y in range(279, 292)}   # the little pictures and the candle that stand on the sill
sash_px = Image.new('RGBA', (W, H)); room = im.copy(); q, r = sash_px.load(), room.load()
for x, y in sash:
    if (x, y) not in glass: q[x, y] = P[x, y]
    if (x, y) in keep and (x, y) not in glass: q[x, y] = P[104, min(277, y + 2)] if x < 104 else P[168, y]   # behind them the rail goes on
    if (x, y) not in keep: r[x, y] = (0, 0, 0, 0)
for g in glass: r[g] = (0, 0, 0, 0)
for x in range(75, 184):    # the bottom rail of the upper sash, which stays when the lower one has gone up
    for y in range(159, 164): r[x, y] = P[x, y]
room.save('game/assets/img/moon_room.png'); sash_px.save('game/assets/img/moon_sash.png')
