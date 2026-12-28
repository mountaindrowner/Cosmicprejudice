#!/usr/bin/env python3
"""Nacht's own pictures and sounds, packed into game/assets/nacht, and its page, game/nacht.html, made from the game's own page.
Nothing of the present game is touched."""
import json, os, re, subprocess, sys
from PIL import Image, ImageEnhance, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art"); O = os.path.join(R, "game/assets/nacht"); os.makedirs(O, exist_ok=True)
op = lambda n: Image.open(os.path.join(A, n + ".png") if os.path.exists(os.path.join(A, n + ".png")) else os.path.join(A, n + "_0.png")).convert("RGBA")
op_n = lambda n: Image.open(os.path.join(O, n + ".png")).convert("RGBA")  # one of its own, made already
def save(im, n): im.save(os.path.join(O, n + ".png"), optimize=True)
LIT_WINDOWS = [(112, 150, 117, 168), (166, 181, 175, 200), (98, 151, 104, 168), (127, 181, 135, 200), (192, 152, 199, 167), (98, 182, 104, 200), (127, 149, 135, 168), (112, 182, 117, 200), (166, 147, 175, 166), (146, 148, 155, 167)]  # the glass of the house on the title page, in the order it is lit
for n in ("title", "title1", "title2", "ext1", "drawing", "drawing1", "breakfast", "assembly", "carpet", "party", "lucas", "rooms1", "rooms2"): save(op(f"n_{n}_0").convert("RGB"), "n_" + n)
for n in ("under", "face", "face2", "hole"): save(op("n_" + n).convert("RGB"), "n_" + n)
def crop(im): return im.crop(im.getbbox())
# the ledge was taken away under these fingers: one hand each
g = op("n_grip_0"); save(crop(g.crop((0, 0, 80, 64))), "n_grip_l"); save(crop(g.crop((80, 0, 160, 64))), "n_grip_r")
save(op("n_spoon_0"), "n_spoon"); save(crop(op("n_edge")), "n_edge")
save(op("n_peep2_3"), "n_peep"); save(op("n_peep2_1"), "n_maid")
for i, n in enumerate(("sugarbowl", "creamjug", "teapot", "coffeepot")): save(op(f"n_tray_{i}"), "n_" + n)
# the portraits again, staring; and with no faces. Eight in a row, two rows
W8 = ["MRSB", "JANE", "KITTY", "MRB", "ELIZ", "CHAR", "DARCY"]
s = Image.new("RGBA", (128 * 8, 256))
for r, k in enumerate(("stare", "blank")):
    for i in range(8): s.paste(op(f"n_{k}_{'ab'[i // 4]}_{i % 4}").resize((128, 128), Image.NEAREST), (i * 128, r * 128))
save(s, "n_ports")
# somebody sitting in the dark
h = op("n_peep2_3"); d = ImageEnhance.Brightness(h).enhance(.2); bg = Image.new("RGBA", (128, 128), (7, 7, 9, 255)); bg.alpha_composite(d)
e = Image.new("RGBA", (128, 128)); px, q = h.load(), e.load()
for y in range(52, 70):
    for x in range(40, 88):
        c = px[x, y]
        if c[3] and min(c[:3]) > 150: q[x, y] = (c[0], c[1], c[2], 120)
bg.alpha_composite(e); save(bg, "n_nobody")
# ---------- Chapters IV to VII: every picture made from pictures we have ----------
import math, random
from PIL import ImageFilter, ImageOps, ImageChops
def tint(im, rgb, k=1.0):
    r, g, b, a = im.split(); m = Image.merge("RGB", (r, g, b)); t = ImageChops.multiply(m, Image.new("RGB", im.size, rgb)); m = Image.blend(m, t, k); m.putalpha(a); return m
# IV: the mud that has not done with her. A band to stand at the foot of the room, with a ragged top
g = op("run_ground").crop((66, 0, 186, 96)); band = Image.new("RGBA", (240, 96))
band.paste(g, (0, 0)); band.paste(ImageOps.mirror(g), (120, 0)); band = ImageEnhance.Brightness(band.crop((0, 0, 216, 96))).enhance(.62); band = tint(band, (150, 120, 96), .5)
random.seed(7); px = band.load(); top = [0] * 216; h = 5.0
for x in range(216):
    h += random.choice((-1, 0, 0, 0, 1)); h = max(1, min(9, h)); top[x] = int(h)
for x in range(216):
    for y in range(96):
        if y < top[x]: px[x, y] = (0, 0, 0, 0)
        elif y < top[x] + 1: px[x, y] = (112, 92, 70, 255)      # the wet edge of it
        elif y < top[x] + 3: c = px[x, y]; px[x, y] = (int(c[0] * .6), int(c[1] * .6), int(c[2] * .6), 255)
save(band, "n_mud")
for s in "lr": save(tint(ImageEnhance.Brightness(op_n("n_grip_" + s)).enhance(.8), (150, 118, 92), .75), "n_mudhand_" + s)
# IV: a hand that has been against the glass
p = op("sash_prints"); save(crop(p.crop((0, 0, 150, 160))), "n_print_l"); save(crop(p.crop((150, 0, 216, 160))), "n_print_r")
# VI: the eye, small, for the sky over the church. Its own pupil is painted out, and one is put in that moves
g = op("g_eye").convert("RGBA"); gp = g.load(); EC = (108, 140)
pup = g.crop((EC[0] - 25, EC[1] - 25, EC[0] + 25, EC[1] + 25)); pm = Image.new("L", pup.size, 0); ImageDraw.Draw(pm).ellipse((1, 1, 48, 48), fill=255); pup.putalpha(pm); pup = pup.resize((17, 17), Image.BOX); pup.putalpha(pup.getchannel("A").point(lambda a: 255 if a > 120 else 0)); save(pup, "n_pupil")
src = g.copy().load()
for y in range(EC[1] - 28, EC[1] + 29):                                                  # its own pupil is painted out with what lies beside it on that row
    half = math.sqrt(max(0, 28 ** 2 - (y - EC[1]) ** 2))
    for x in range(EC[0] - 28, EC[0] + 29):
        if abs(x - EC[0]) <= half: gp[x, y] = src[int(EC[0] - half - 3 if x < EC[0] else EC[0] + half + 3), y]
e = g.crop((24, 86, 200, 178)); w, hh = e.size; m = Image.new("L", e.size, 0); mp = m.load()
for y in range(hh):
    for x in range(w):
        d = math.hypot((x - w * .5) / (w * .5), (y - hh * .56) / (hh * .5)); mp[x, y] = int(255 * max(0, min(1, (1 - d) * 3.2)))
e = e.convert("RGB").resize((60, 31), Image.BOX).quantize(20).convert("RGBA"); e.putalpha(m.resize((60, 31), Image.BOX).point(lambda a: 255 if a > 200 else 150 if a > 110 else 70 if a > 40 else 0)); save(e, "n_eye")
# VII: the one long arm that goes round the room: the sleeve we have, laid end to end, with its hand at the last
a = crop(op("gr_arm_0")).rotate(90, expand=True); sl = a.crop((6, 0, 46, a.height)); hand = a.crop((46, 0, a.width, a.height)); n = 6
arm = Image.new("RGBA", (sl.width * n + hand.width, a.height))
for i in range(n): arm.alpha_composite(sl if i % 2 == 0 else ImageOps.mirror(sl), (i * sl.width, 0))
arm.alpha_composite(hand, (n * sl.width, 0)); save(arm, "n_longarm")
# V: Mr. Collins has bowed, and gone on bowing. A still: along the table, round both candlesticks, and back to look at whoever is holding the glass
room = op("longbourn_dining").convert("RGBA"); still = ImageEnhance.Brightness(room).enhance(.8); d = ImageDraw.Draw(still)
body = Image.open(os.path.join(R, "assets/raw/cast/collins/r_south-east.png")).convert("RGBA"); bp = body.load()
for y in range(0, 22):
    for x in range(88): bp[x, y] = (0, 0, 0, 0)          # his head is not there at present
BX, BY = 2, 150; still.alpha_composite(body, (BX, BY)); col = (BX + 42, BY + 22)
def bez(p0, p1, p2, p3, n=40): return [((1-t)**3*p0[0] + 3*(1-t)**2*t*p1[0] + 3*(1-t)*t*t*p2[0] + t**3*p3[0], (1-t)**3*p0[1] + 3*(1-t)**2*t*p1[1] + 3*(1-t)*t*t*p2[1] + t**3*p3[1]) for t in [i / n for i in range(n + 1)]]
def loop(c, r, a0, a1, n=44): return [(c[0] + math.cos(a0 + (a1 - a0) * i / n) * r, c[1] + math.sin(a0 + (a1 - a0) * i / n) * r * .5) for i in range(n + 1)]
C1, C2 = (81, 180), (133, 206); HEAD = (100, 262)
path = bez(col, (col[0] + 2, col[1] - 26), (62, 150), (C1[0] - 11, C1[1])) + loop(C1, 11, math.pi, math.pi * 3.9) + bez((C1[0] + 10.5, C1[1] - 1.7), (104, 184), (112, 204), (C2[0] - 11, C2[1])) + loop(C2, 11, math.pi, math.pi * 3.9) + bez((C2[0] + 10.5, C2[1] - 1.7), (176, 212), (204, 236), (198, 276)) + bez((198, 276), (192, 330), (160, 356), (128, 350)) + bez((128, 350), (112, 347), (106, 342), (HEAD[0] + 6, HEAD[1] + 60), 16)
keep = [(c, still.crop((c[0] - 4, c[1] - 34, c[0] + 5, c[1] - 1))) for c in (C1, C2)]   # the candlesticks, to stand in front of it again
def tube(pts, w, fill):
    for (x, y) in pts: d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=fill)
dense = []
for i in range(len(path) - 1):
    (x0, y0), (x1, y1) = path[i], path[i + 1]; n = max(1, int(math.hypot(x1 - x0, y1 - y0) * 2))
    dense += [(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n) for j in range(n)]
tube([(x + 1, y + 3) for x, y in dense], 7, (20, 12, 8, 120)); tube(dense, 7.4, (40, 26, 22, 255)); tube(dense, 5.6, (146, 108, 92, 255)); tube([(x - .3, y - .7) for x, y in dense], 4.2, (184, 146, 124, 255)); tube([(x - .8, y - 1.5) for x, y in dense], 1.5, (212, 180, 156, 255))
acc = 0
for i in range(1, len(dense) - 1):                                                        # the folds in it
    acc += math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1])
    if acc > 9: acc = 0; tx, ty = dense[i + 1][0] - dense[i - 1][0], dense[i + 1][1] - dense[i - 1][1]; L = math.hypot(tx, ty) or 1; nx, ny = -ty / L, tx / L; d.line((dense[i][0] + nx * .6, dense[i][1] + ny * .6, dense[i][0] + nx * 2.5, dense[i][1] + ny * 2.5), fill=(124, 90, 78, 255))
for c, k in keep: still.paste(k, (c[0] - 4, c[1] - 34))
face = op("v_COLLINS_rest").crop((24, 4, 96, 80)); fm = face.load()
for y in range(62, 76):
    for x in range(72):
        if fm[x, y][3] and max(fm[x, y][:3]) < 70: fm[x, y] = (0, 0, 0, 0)                 # no coat comes with it
still.alpha_composite(face, (HEAD[0] - 36, HEAD[1] - 8))
v = Image.new("L", (216, 384), 0); vd = ImageDraw.Draw(v); vd.ellipse((-70, -40, 286, 470), fill=255); v = v.filter(ImageFilter.GaussianBlur(40)); dark = Image.new("RGBA", (216, 384), (6, 5, 8, 255)); still = Image.composite(still, dark, v)
bought = os.path.join(A, "n_neck2_0.png")                                                 # the same picture with the neck painted (bought; assets/art24_manifest.json)
if os.path.exists(bought): save(Image.open(bought).convert("RGB"), "n_neck")
elif not os.path.exists(os.path.join(O, "n_neck.png")): save(still.convert("RGB"), "n_neck")
# rooms seen the wrong way round, with the candles out
for n in ("netherfield_drawing", "longbourn_dining", "meryton", "phillips_party", "nf_ball"):
    r = ImageOps.mirror(op(n).convert("RGB")); gy = ImageOps.grayscale(r).convert("RGB"); r = Image.blend(r, gy, .7); r = ImageEnhance.Brightness(r).enhance(.42); r = ImageChops.multiply(r, Image.new("RGB", r.size, (200, 214, 255))); save(r, "n_" + n)
for n in json.load(open(os.path.join(R, "assets/nacht_sounds.json"))):
    src, dst = os.path.join(R, "assets/raw/nsfx", n + ".wav"), os.path.join(O, n + ".mp3")
    if os.path.exists(src) and not os.path.exists(dst): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-20:TP=-2:LRA=11" + (",volume=9.5dB,alimiter=limit=0.85" if n == "nb_shock" else ""), "-ar", "44100", "-ac", "1", "-b:a", "80k", dst], check=True)
# IX. Miss Bingley, folded: four stages (tools/fold_src.py), with the pleats painted (bought; assets/art25_manifest.json)
for k in range(4):
    if os.path.exists(os.path.join(A, f"n_fold_{k}.png")): save(Image.open(os.path.join(A, f"n_fold_{k}.png")).convert("RGBA"), f"n_fold{k + 1}")
# VIII. The voice at the door, for the fourth time of asking (bought), and as loud there as "It is only Mama"
src, dst = os.path.join(R, "assets/raw/nsfx/nb_maria_raw.mp3"), os.path.join(O, "nb_maria.mp3")
if os.path.exists(src) and not os.path.exists(dst): subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.16", "-i", src, "-af", "volume=8.6dB,alimiter=limit=0.9:level=false,afade=t=in:d=0.02", "-ar", "44100", "-ac", "1", "-b:a", "80k", dst], check=True)
# X. The one face, in the windows of the lane: a little larger in each. The glass only; the bars and the boughs stay as they are
lane = Image.open(os.path.join(R, "game/assets/img/lm_lane.png")).convert("RGB"); head = op_n("n_peep")
def lit(box, face_w, cx, eye_y, glass=None, bright=1.0):
    x0, y0, x1, y1 = box; k = face_w / 44.0; h = head.resize((max(1, round(128 * k)),) * 2, Image.LANCZOS)
    out = Image.new("RGBA", (216, 384)); L, Q = lane.load(), out.load()
    room = Image.new("RGBA", (216, 384)); room.alpha_composite(Image.new("RGBA", (x1 - x0, y1 - y0), (46, 56, 50, 255)), (x0, y0))
    fx, fy = round(cx - 64 * k), round(eye_y - 63 * k); layer = Image.new("RGBA", (216, 384)); layer.alpha_composite(h, (max(0, fx), max(0, fy)), (max(0, -fx), max(0, -fy))); room.alpha_composite(layer); P = room.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = L[x, y]
            if glass and not glass(r + g + b, r, b): continue
            c = P[x, y]; Q[x, y] = (min(255, int(c[0] * .78 * bright)), min(255, int(c[1] * .9 * bright)), min(255, int(c[2] * .84 * bright)), 255)
    return out
pane = lambda s, r, b: 40 <= s <= 104 and b > r  # darker than the bars, lighter than the boughs, and not the curtain
save(lit((170, 49, 180, 108), 9, 175, 74, pane, 1.15), "n_win1"); save(lit((170, 144, 187, 190), 17, 178, 163, pane, 1.15), "n_win2"); save(lit((102, 148, 124, 196), 34, 113, 170, None, 1.1), "n_win3")
# Afterwards. The windows of the house, lit: the glass of each, to be shown one more at a time
t2 = op_n("n_title2").convert("RGB"); T = t2.load(); lw = Image.new("RGBA", (216, 384)); Q = lw.load()
for (x0, y0, x1, y1) in LIT_WINDOWS:
    for y in range(y0, y1):
        for x in range(x0, x1):
            if sum(T[x, y]) < 75: f = 1 - .3 * (y - y0) / (y1 - y0); Q[x, y] = (int(232 * f), int(190 * f), int(112 * f), 255)
save(lw, "n_lit")
# the page
p = open(os.path.join(R, "game/index.html")).read().replace('<script src="js/opinions.js"></script>\n', "").replace('<script src="js/after.js"></script>\n', "").replace('<script src="js/drawer.js"></script>\n', "").replace('<script src="js/choices.js"></script>\n', "").replace('<script src="js/dev.js"></script>\n', "").replace('<script src="js/film.js"></script>\n', "").replace('<script src="js/door.js"></script>\n', "")  # these belong to the present game only
p = re.sub(r'<script src="js/(games/(manners|pane|plan|sea|fishing|pails|below|quarter|shoot|shadow|inattentive|room)|data2|chapters2|data3|chapters3)\.js"></script>\n', "", p)  # it has only the first chapters
p = p.replace("<title>Things Not Spoken Of</title>", "<title>Nacht</title>"); p = re.sub(r'<meta name="claude:search"[^>]*>', '<meta name="claude:search" content="Nacht: the first ten chapters of a voiced pixel-art gothic adventure, haunted. A horror version, with frightening pictures and sounds.">', p)
tag = lambda n: f'<script src="js/nacht/{n}.js"></script>\n'
def after(s, mark, add): assert s.count(mark) == 1, mark; return s.replace(mark, mark + "\n" + add.rstrip("\n"))
p = p.replace('<script src="js/stock.js"></script>\n', "")  # Nacht fetches everything before the first touch, and is dark from the first moment
p = re.sub(r'<script>try \{ if \(!\(\+localStorage[^\n]*\n', "", re.sub(r'<div id="first">[^\n]*\n', "", re.sub(r'(?m)^#first[^\n]*\n', "", p))); assert "first\"" not in p and "stock.js" not in p
p = after(p, '<script src="js/core.js"></script>', tag("pack") + tag("before")); p = after(p, '<script src="js/flow.js"></script>', "".join(map(tag, ("haunt", "fixed", "moments", "later", "last", "names", "front"))))
open(os.path.join(R, "game/nacht.html"), "w").write(p); subprocess.run([sys.executable, os.path.join(R, "tools/pack_nacht.py")], check=True)
print(sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O)) // 1024, "KB in", len(os.listdir(O)), "files")
