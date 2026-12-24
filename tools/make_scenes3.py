#!/usr/bin/env python3
"""Rooms and keepsakes for Chapters XVI to XXIII, made out of pictures the project already has.  python3 tools/make_scenes3.py
Nothing here is bought. Rooms that are only standing in for a picture still to be made are marked STAND-IN."""
import os, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art/"); G = os.path.join(R, "game/assets/img/")
def op(n): p = A + n + ".png"; return Image.open(p if os.path.exists(p) else G + n + ".png").convert("RGBA")
def save(im, n, q=0):
    im = im.convert("RGBA")
    if q: a = im.getchannel("A"); im = im.convert("RGB").quantize(q, dither=Image.Dither.NONE).convert("RGBA"); im.putalpha(a)
    im.save(G + n + ".png", optimize=True); print(n, im.size)
flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
def tint(im, rgb, sat=1, bright=1):
    a = np.asarray(im.convert("RGB")).astype(float); l = a.mean(axis=2, keepdims=True); a = (l + (a - l) * sat) * np.array(rgb) * bright
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8")).convert("RGBA")

# Mrs. Bennet's dressing-room: the room with the sofa, the other way about, in a warmer light
save(tint(flip(op("chaise")), (1.04, .99, .9)), "mrsb_room", 96)
# the lane to Lucas Lodge, in October: the walk between the hedges, the other way about
save(tint(flip(op("hs_grove")), (1.08, 1.0, .8), .92), "lane", 96)
# the shrubbery: the garden before the house, and nobody at the door
im = op("n_ext1_0"); a = np.asarray(im).copy(); yy, xx = np.indices(a.shape[:2])
for y, x in zip(*np.where((a[..., :3].astype(int).sum(axis=2) < 110) & (yy > 210) & (yy < 250) & (np.abs(xx - 78) < 8))): a[y, x] = a[y, x + 6]
save(tint(Image.fromarray(a), (1.03, 1.0, .92), .95), "shrubbery", 96)
# the Harringtons' parlour: the first drawing of the north parlour, which was never used
save(op("north_parlour"), "harringtons", 96)
# STAND-IN: the inn at Lambton (to be bought)
save(tint(flip(op("hunsford")), (1.06, .98, .86), .9, .95), "lambton", 96)

# ---------- keepsakes: 104 square with a clear margin, as tools/make_keeps.py makes them ----------
def keep(im, n):
    a = np.asarray(im.convert("RGBA")).copy(); a[a[..., 3] < 110] = 0; a[a[..., 3] > 0, 3] = 255; im = Image.fromarray(a); im = im.crop(im.getbbox())
    k = min(1, 94 / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST) if k < 1 else im
    q = Image.new("RGBA", (104, 104)); q.paste(im, ((104 - im.width) // 2, (104 - im.height) // 2)); save(q, "k_" + n)
def clean(im):  # no specks: only the largest piece is kept
    a = np.asarray(im).copy(); on = a[..., 3] > 110; lab = np.zeros(on.shape, int); sizes = [0]
    for y0, x0 in zip(*np.where(on)):
        if lab[y0, x0]: continue
        sizes.append(0); n = len(sizes) - 1; todo = [(y0, x0)]; lab[y0, x0] = n
        while todo:
            y, x = todo.pop(); sizes[n] += 1
            for j, i in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= j < on.shape[0] and 0 <= i < on.shape[1] and on[j, i] and not lab[j, i]: lab[j, i] = n; todo.append((j, i))
    a[lab != int(np.argmax(sizes))] = 0; return Image.fromarray(a)
keep(op("k_salts_0"), "pails"); keep(op("k_fan_0"), "quarter"); keep(clean(op("k_card_0")), "shadow"); keep(op("k_glove_1"), "room"); keep(op("k_catch_1"), "inattentive")
g = op("gr_glass"); keep(g.resize((g.width * 2, g.height * 2), Image.NEAREST), "below")
f = np.asarray(op("k_pen_0")).copy(); ys, xs = np.where(f[..., 3] > 0); f[ys.max() - 13:, :] = 0  # a feather, not a pen: the cut end of it is gone
keep(Image.fromarray(f).rotate(-28, Image.NEAREST, expand=True), "shoot")

# ---------- Mr. Darcy after London: grey at the temples (the same face, six times over, a few hairs changed) ----------
P = os.path.join(R, "game/assets/port/"); d = np.asarray(Image.open(P + "DARCY.png").convert("RGBA")).copy()
for f in range(d.shape[1] // 128):
    for y in range(26, 66):
        for x in range(66, 94):
            r, g, b, al = d[y, f * 128 + x].astype(int)
            if al < 200 or r + g + b > 110: continue                                          # only his hair, which is very nearly black
            e = ((x - 80) / 10) ** 2 + ((y - 41) / 11.5) ** 2; h = ((x * 73 + y * 151) % 17) / 17    # thick in the middle of the temple, thinning out
            burn = 72 <= x <= 78 and 46 <= y <= 63 and (x + y) % 2
            if e < 1 and h > .12 + e ** 1.3 or burn: d[y, f * 128 + x, :3] = (142, 140, 148) if (x - y) % 5 == 0 else (108, 106, 114) if (x - y) % 5 == 2 else (74, 72, 80)
Image.fromarray(d).save(P + "DARCY2.png", optimize=True); print("DARCY2", d.shape)

# ---------- the letter in the hand, at a window in summer (it was painted in the snow) ----------
a = np.asarray(Image.open(G + "i_jletter.png").convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(2), a.min(2); cold = (mx - mn < 26) & (r <= b + 6)                              # snow, sky and bare branches: no colour in them, and not warm
v = (mx + mn) / 2 / 255; leaf = np.stack([70 + 120 * v, 96 + 128 * v, 52 + 84 * v], -1)       # the same lights and darks, in leaf
k = np.clip((v - .25) * 3, 0, 1)[..., None] * cold[..., None]; out = a * (1 - k * .82) + leaf * k * .82
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(G + "i_gletter.png", optimize=True)

# ---------- the lawn at Longbourn at dusk ----------
a = np.asarray(Image.open(G + "longbourn_ext.png").convert("RGB")).astype(float); H_ = a.shape[0]
y = np.linspace(0, 1, H_)[:, None, None]; lum = a.mean(2, keepdims=True)
dusk = (a * .45 + lum * .25) * np.array([.62, .7, 1.0]) + np.array([34, 16, 6]) * np.clip(1 - y * 2.4, 0, 1)   # blue below, the last of the light above
Image.fromarray(dusk.clip(0, 255).astype(np.uint8)).save(G + "lawn_night.png", optimize=True); print("i_gletter, lawn_night")

# ---------- the little breakfast-room at Pemberley, late, with nobody in it (the Longbourn one, turned about, by candle) ----------
a = np.asarray(Image.open(G + "longbourn_breakfast.png").convert("RGB"))[:, ::-1].astype(float); lum = a.mean(2, keepdims=True)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; glow = np.clip(1.25 - np.hypot(xx - 120, yy - 215) / 190, .45, 1.2)[..., None]
n = (a * .6 + lum * .4) * np.array([1.16, .98, .7]) * glow * .82 + np.array([14, 8, 4])
Image.fromarray(n.clip(0, 255).astype(np.uint8)).save(G + "pem_small.png", optimize=True); print("pem_small")
# bridge.png is not made here: it is the end of the game "Wholly Inattentive", taken by tools/cap_bridge.js, with a[0:46] = a[46:92][::-1] over the bars and then halved.

# ---------- a long window with the water standing against it, clear to the very top (the window of Chapter XII, the night outside it turned to water) ----------
a = np.asarray(Image.open(G + "i_pane.png").convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
glass = ((b > r + 8) & (b >= g))[..., None]; lum = a.mean(2, keepdims=True); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
wave = (np.sin(xx * .21 + np.sin(yy * .09) * 3) * np.sin(yy * .33 + xx * .05) > .72)[..., None] * 16            # the light going about in it
w = np.concatenate([lum * .5 + 8, lum * .95 + 44, lum * .82 + 40], -1) + wave
Image.fromarray((a * (1 - glass) + w * glass).clip(0, 255).astype(np.uint8)).save(G + "pem_window.png", optimize=True); print("pem_window")

# ---------- the landlady at Lambton: the housekeeper's face in another gown and brown hair (she is only a voice in the yard and a small head) ----------
d = np.asarray(Image.open(P + "REYN.png").convert("RGBA")).astype(float); r, g, b, al = d[..., 0], d[..., 1], d[..., 2], d[..., 3]
yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]; xx = xx % 128; mx, mn = d[..., :3].max(2), d[..., :3].min(2); lum = (r + g + b) / 3
shawl = (al > 200) & (r > g + 10) & (g - b < 11) & (yy > 70); hair = (al > 200) & (mx - mn < 26) & (lum > 50) & (lum < 150) & (yy < 72) & (xx > 26) & (xx < 100) & (r >= b)
out = d.copy()
out[shawl, :3] = np.stack([lum * .55, lum * .8 + 8, lum * .7 + 14], -1)[shawl]                  # bottle green
out[hair, :3] = np.stack([lum * .86 + 6, lum * .6, lum * .4], -1)[hair]                          # brown
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(P + "HOST.png", optimize=True); print("HOST")

# ---------- the linen-press with the linen in it (the press and the piles of the game, as the story finds them: full) ----------
press = Image.open(G + "bl_press.png").convert("RGBA")
shelves = (142, 248, 351)                                                                     # the tops of the three boards the piles sit on
for si, base in enumerate(shelves):
    for ci, cx in enumerate((64, 152)):
        for name, dy, sc in (("bl_pile_c", -22, .8), ("bl_pile_b", -12, .9), (("bl_pile", "bl_pile_b", "bl_pile_c")[(si + ci) % 3], 0, 1)):   # three deep on every shelf
            im = Image.open(G + name + ".png").convert("RGBA"); w, h = int(im.width * sc * 1.05), int(im.height * sc * 1.05); im = im.resize((w, h), Image.NEAREST)
            press.alpha_composite(im, (cx - w // 2, base - h + dy))
a = np.asarray(press.convert("RGB")).astype(float); yy, xx = np.mgrid[0:384, 0:216]; glow = np.clip(1.15 - np.hypot(xx - 108, yy - 230) / 260, .5, 1.1)[..., None]   # one candle held up to it
Image.fromarray((a * glow * np.array([1.05, .98, .86])).clip(0, 255).astype(np.uint8)).save(G + "linen.png", optimize=True); print("linen")
