#!/usr/bin/env python3
"""The page that shows every moment of Nacht by itself: dist/gallery (index.html, show.html, clips, and what the moments need to be played).
   python3 tools/build_gallery.py MOMENTS.json FRAMES_DIR      (both made by tools/gallery/film.js; frames are FRAMES_DIR/<key>/NNN.jpg, ten to the second)"""
import glob, html, json, os, re, shutil, subprocess, sys
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = R + "/game"; O = R + "/dist/gallery"; T = R + "/tools/gallery"
M = json.load(open(sys.argv[1])); F = sys.argv[2]; FPS = 10
shutil.rmtree(O, ignore_errors=True); os.makedirs(O + "/clips")
# ---------- what the moments need ----------
page = open(G + "/nacht.html").read(); pack = open(G + "/js/imgpack.js").read() + open(G + "/js/nacht/pack.js").read(); need = set(re.findall(r'src="(js/[^"]+)"', page)); others = open(T + "/leave.txt").read().split()
for d, _, fs in os.walk(G + "/assets"):
    for f in fs:
        k = os.path.relpath(os.path.join(d, f), G)
        if not f.startswith(".") and f'"{k}"' not in pack and k not in others: need.add(k)
for k in sorted(need): os.makedirs(os.path.dirname(f"{O}/{k}"), exist_ok=True); shutil.copy(f"{G}/{k}", f"{O}/{k}")
shutil.copy(T + "/single.js", O + "/js/single.js")
page = re.sub(r'<meta name="claude:search"[^>]*>', '', page).replace("<title>Nacht</title>", "<title>One moment</title>").replace("<canvas id=\"c\"></canvas>", '<canvas id="c"></canvas><div id="veil" style="position:fixed;inset:0;z-index:9;display:grid;place-items:center;text-align:center;padding:24px;background:#050403;color:#e8dcc0;font:italic 22px Fell,serif">A candle is being put out...</div>')
i = page.rindex("</body>"); page = page[:i] + '<script src="js/single.js"></script>\n' + page[i:]; open(O + "/show.html", "w").write(page)
# ---------- the clips: one film to a chapter of the page; and a small picture of each ----------
secs = []
for m in M: secs.append(m["sec"]) if m["sec"] not in secs else None
for n, s in enumerate(secs):
    L = [m for m in M if m["sec"] == s and glob.glob(f"{F}/{m['key']}/*.jpg")]; lst = []; at = 0; posters = []
    for m in L:
        fs = sorted(glob.glob(f"{F}/{m['key']}/*.jpg"))[m.get("a", 0):m.get("b") or None]; m["v"] = n; m["at"] = round(at / FPS, 2); m["len"] = round(len(fs) / FPS, 2); at += len(fs); lst += fs; posters.append(fs[min(len(fs) - 1, max(0, m.get("p", len(fs) // 2) - m.get("a", 0)))])
    if not L: continue
    open("/tmp/gallery.txt", "w").write("".join(f"file '{f}'\nduration {1 / FPS}\n" for f in lst))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-r", str(FPS), "-f", "concat", "-safe", "0", "-i", "/tmp/gallery.txt", "-vf", "scale=288:512", "-r", str(FPS), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "27", "-preset", "slow", "-g", "5", "-movflags", "+faststart", f"{O}/clips/{n}.mp4"], check=True)
    im = Image.new("RGB", (8 * 180, (len(L) - 1) // 8 * 320 + 320))
    for i, p in enumerate(posters): im.paste(Image.open(p).resize((180, 320), Image.LANCZOS), (i % 8 * 180, i // 8 * 320)); L[i]["pic"] = i
    im.save(f"{O}/clips/{n}.jpg", quality=80)
out = [{k: m[k] for k in ("key", "play", "sec", "name", "ch", "how", "note", "v", "at", "len", "pic", "n") if k in m} for m in M]
t = open(T + "/page.html").read().replace("/*DATA*/[]", json.dumps(out, ensure_ascii=False).replace("</", "<\\/")); open(O + "/index.html", "w").write(t)
n = sum(len(f) for _, _, f in os.walk(O)); print(n, "files", round(sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(O) for f in fs) / 1e6, 1), "MB;", len(out), "moments;", sum("v" in m for m in out), "with a film")
if n > 512: sys.exit("too many files")
