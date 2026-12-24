#!/usr/bin/env python3
"""Nacht's own pictures and sounds, packed into game/assets/nacht, and its page, game/nacht.html, made from the game's own page.
Nothing of the present game is touched."""
import json, os, re, subprocess, sys
from PIL import Image, ImageEnhance, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(R, "assets/raw/art"); O = os.path.join(R, "game/assets/nacht"); os.makedirs(O, exist_ok=True)
op = lambda n: Image.open(os.path.join(A, n + ".png")).convert("RGBA")
def save(im, n): im.save(os.path.join(O, n + ".png"), optimize=True)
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
for n in json.load(open(os.path.join(R, "assets/nacht_sounds.json"))):
    src, dst = os.path.join(R, "assets/raw/nsfx", n + ".wav"), os.path.join(O, n + ".mp3")
    if os.path.exists(src) and not os.path.exists(dst): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-20:TP=-2:LRA=11" + (",volume=9.5dB,alimiter=limit=0.85" if n == "nb_shock" else ""), "-ar", "44100", "-ac", "1", "-b:a", "80k", dst], check=True)
# the page
p = open(os.path.join(R, "game/index.html")).read()
p = re.sub(r'<script src="js/(games/(volume2|manners|pane|plan|sea|fishing)|data2|chapters2)\.js"></script>\n', "", p)  # it has only the first chapters
p = p.replace("<title>Things Not Spoken Of</title>", "<title>Nacht</title>"); p = re.sub(r'<meta name="claude:search"[^>]*>', '<meta name="claude:search" content="Nacht: the first three chapters of a voiced pixel-art gothic adventure, haunted. A horror version, with frightening pictures and sounds.">', p)
tag = lambda n: f'<script src="js/nacht/{n}.js"></script>\n'
def after(s, mark, add): assert s.count(mark) == 1, mark; return s.replace(mark, mark + "\n" + add.rstrip("\n"))
p = after(p, '<script src="js/core.js"></script>', tag("before")); p = after(p, '<script src="js/flow.js"></script>', "".join(map(tag, ("haunt", "fixed", "moments", "front"))))
open(os.path.join(R, "game/nacht.html"), "w").write(p)
print(sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O)) // 1024, "KB in", len(os.listdir(O)), "files")
