#!/usr/bin/env python3
"""python3 tools/itch/make_kit.py <frames dir>: dist/itch-kit/ and dist/itch-kit.zip, from the frames that pictures.js wrote and words.py"""
import os, sys, glob, html, shutil, subprocess, zipfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import words as w
R = os.path.dirname(os.path.dirname(H)); F = sys.argv[1]; K = os.path.join(R, "dist", "itch-kit"); shutil.rmtree(K, ignore_errors=True); os.makedirs(K + "/screenshots")
png = lambda k, i, to: Image.open(f"{F}/{k}/{i:03d}.png").convert("RGB").save(f"{K}/{to}", optimize=True)
def gif(k, to, fps, colours=200):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", f"{F}/{k}/%03d.png", "-vf", f"split[a][b];[a]palettegen=max_colors={colours}:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", "-loop", "0", f"{K}/{to}"], check=True)
png("cover_out", 0, "cover-the-house-is-out.png"); png("door", 0, "game-frame-door.png"); png("cover", 0, "cover-still.png"); png("banner", 0, "banner-still.png")
Image.open(f"{F}/walls/000.png").convert("RGB").save(K + "/background-the-walls.jpg", quality=88)
VIEWS = [("v1_yes", 5), ("v2_home", 6), ("v3_ball", 6), ("p3_dance", 0), ("v4_smile", 5), ("p5_soup", 0), ("v5_lake", 6), ("p4_count", 0), ("p1_tea", 0), ("p2_fish", 0), ("v7_dinner", 6), ("v6_view", 6), ("v8_after", 0)]
jobs = [("cover", "cover.gif", 6), ("banner", "banner.gif", 4)]; NAMES = []
for n, (k, fps) in enumerate(VIEWS, 1):
    f = f"screenshots/{n:02d}-{k.split('_')[1]}." + ("gif" if fps else "png"); NAMES.append(f)
    if fps: jobs.append((k, f, fps))
    else: png(k, 0 if k in ("p3_dance", "v8_after") else 1, f)
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: gif(*j), jobs))
for f in glob.glob(K + "/**/*.gif", recursive=True):
    if os.path.getsize(f) > 2.9e6: k = next(j for j in jobs if f.endswith(j[1])); gif(*k, colours=64)
page = w.page(); open(K + "/page-text.html", "w").write(page)
for f in ("fell.woff2", "fell-italic.woff2"): shutil.copy(f"{R}/game/assets/fonts/{f}", K)
FONT = "@font-face{font-family:Fell;src:url(fell.woff2)}@font-face{font-family:Fell;font-style:italic;src:url(fell-italic.woff2)}"
# how the page will look: not itch's own page, only the same arrangement of the parts
shots = "".join(f'<img src="{n}" alt="">' for n in NAMES[:5]); more = "".join(f'<img src="{n}" alt="">' for n in NAMES[5:])
open(K + "/PREVIEW.html", "w").write(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Preview of the page</title><style>{FONT}
body{{margin:0;background:#0d1211 url(background-the-walls.jpg) top center no-repeat;font:18px/1.5 Fell,serif;color:#3a2c1c}}main{{max-width:960px;margin:0 auto;background:#f4ead6;box-shadow:0 0 40px #0006}}.b{{display:block;width:100%}}.g{{position:relative;width:432px;max-width:100%;margin:28px auto;height:768px;background:url(game-frame-door.png) center/cover}}.g span{{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);background:#7a2f2a;color:#fff;padding:12px 26px;border-radius:3px}}.c{{display:grid;grid-template-columns:1fr 300px;gap:36px;padding:8px 36px 60px}}.s img{{width:100%;margin-bottom:12px;display:block}}h2{{color:#7a2f2a;font-weight:400;font-size:27px;margin:.8em 0 .3em}}hr{{border:0;border-top:1px solid #c8b48a}}@media(max-width:760px){{.c{{grid-template-columns:1fr;padding:8px 20px}}}}</style>
<main><img class="b" src="banner.gif" alt="Things Not Spoken Of"><div class="g"><span>Run game</span></div><div class="c"><div>{page}</div><div class="s">{shots}{more}</div></div></main>""")
esc = html.escape; box = lambda t, big=0: f'<div class="box"><textarea readonly rows="{big or 2}">{esc(t)}</textarea><button>Copy</button></div>'
news = "".join(f"<h3>{esc(a)}: “{esc(b)}”</h3>" + (f"<p>Picture: <b>{c}</b></p>" if c else "") + box("\n\n".join(t), 7) for a, b, c, t in w.NEWS)
reps = "".join(f"<p><b>{esc(a)}</b></p>" + box(b, 1) for a, b in w.REPLIES)
open(K + "/START-HERE.html", "w").write(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Itch kit: Things Not Spoken Of</title><style>{FONT}
body{{margin:0;background:#f4ead6;color:#2f2418;font:19px/1.55 Fell,Georgia,serif}}main{{max-width:760px;margin:0 auto;padding:36px 22px 90px}}h1{{font-weight:400;font-size:44px;line-height:1.1;margin:0 0 8px}}h2{{font-weight:400;font-size:30px;color:#7a2f2a;margin:52px 0 6px;border-top:1px solid #c8b48a;padding-top:22px}}h3{{font-size:20px;margin:28px 0 6px}}table{{border-collapse:collapse;width:100%}}td{{border-bottom:1px solid #d9c8a2;padding:9px 12px 9px 0;vertical-align:top}}td:first-child{{white-space:nowrap;font-style:italic}}img{{max-width:100%;display:block}}.two{{display:grid;grid-template-columns:1fr 1fr;gap:14px}}.box{{position:relative}}textarea{{width:100%;box-sizing:border-box;font:16px/1.5 Fell,Georgia,serif;padding:12px 78px 12px 12px;border:1px solid #b89f6c;background:#fffaf0;color:#2f2418;resize:vertical}}button{{position:absolute;right:8px;top:8px;font:15px Fell,serif;background:#7a2f2a;color:#fff;border:0;padding:7px 13px;cursor:pointer}}.w{{background:#e9dab8;padding:14px 18px}}@media(max-width:600px){{td:first-child{{white-space:normal}}}}</style><main>
<h1>The itch.io kit</h1><p>The page looks like a sweet Regency romance. It behaves like everybody in the story: something is wrong, and it is too polite to say so. Open <a href="PREVIEW.html">PREVIEW.html</a> on a computer and scroll slowly to see it all together.</p><img src="cover.gif" alt="The cover">
<h2>1. Put the page together</h2><table>
<tr><td>Title</td><td>Things Not Spoken Of</td></tr><tr><td>Kind of project</td><td>HTML. Upload <b>things-not-spoken-of.zip</b> and tick “This file will be played in the browser”.</td></tr><tr><td>Size</td><td>432 × 768, with Mobile friendly (portrait) and the fullscreen button on.</td></tr><tr><td>Cover image</td><td><b>cover.gif</b></td></tr><tr><td>Screenshots</td><td>Everything in the <b>screenshots</b> folder, in number order. If you want only five, use 01, 02, 04, 05 and 07.</td></tr><tr><td>Genre</td><td>Interactive Fiction</td></tr><tr><td>Generative AI</td><td><b>Yes</b>: graphics, sound, text and code. Answer this one truthfully.</td></tr><tr><td>Visibility</td><td>Draft, until you have played it there yourself.</td></tr></table>
<h3>Short description</h3>{box(w.SHORT)}<h3>Tags</h3>{box(", ".join(w.TAGS), 2)}<h3>The page itself</h3><p>In the description box, switch to the HTML view (the &lt;&gt; button), then paste.</p>{box(page, 9)}
<h2>2. Dress it</h2><p>Save the page, open it, and choose Edit theme.</p><table><tr><td>Banner</td><td><b>banner.gif</b></td></tr><tr><td>Background</td><td><b>background-the-walls.jpg</b>, centred, at the top, not repeated</td></tr><tr><td>Behind the Run button</td><td><b>game-frame-door.png</b> (Embed background). One presses “Run game” on a closed door.</td></tr><tr><td>Colours</td><td>Outside #0d1211 · Page #f4ead6 · Text #3a2c1c · Links and buttons #7a2f2a</td></tr></table><p>If a moving picture is refused for its size, use the one with “still” in its name.</p>
<h2>3. What is wrong with the page</h2><p><b>For you only.</b> Nobody should be told any of this.</p><table>
<tr><td>The cover</td><td>About three seconds in, the hill breathes and the rooks leave. Then nothing has happened.</td></tr><tr><td>The banner</td><td>Leave it for eight seconds and look in the water.</td></tr><tr><td>The words</td><td>The first letters of the seven opening paragraphs spell CURTSEY, which is what one must do in Chapter XV. Do not change the first word of any of them.</td></tr><tr><td>The walls</td><td>On a computer, portraits hang at either side, looking politely away. Further down, the same people are looking at you. At the bottom, the frames are empty.</td></tr><tr><td>They are very happy</td><td>His hat leaves by itself.</td></tr><tr><td>Mr. Darcy smiles</td><td>Night falls and morning comes. He has not moved.</td></tr><tr><td>By the lake</td><td>“An excellent likeness of three of them.” The third is the dog.</td></tr><tr><td>The order</td><td>The first three pictures are quite innocent. They get steadily worse, and the captions never notice.</td></tr></table>
<h2>4. The weeks after</h2><p>Four posts for the devlog. In the third week, change the cover to the one below: the same party on the same bank, and no house. The next Thursday, put it back.</p><img src="cover-the-house-is-out.png" alt="The second cover">{news}<p>These are jokes. If you mend something real, say so in a separate, ordinary post.</p>
<h2>5. Answers for the comments</h2>{reps}<p class="w"><b>Where the page tells the truth.</b> At the foot of the page there is a plain note saying that this is a horror story and what is in it, the last tag is “horror”, and the AI tools are named. Please keep those three. The trick is on people who are enjoying it, and nobody should be frightened who asked not to be.</p>
</main><script>document.querySelectorAll('.box button').forEach(b=>b.onclick=()=>{{const t=b.previousElementSibling;t.select();const ok=()=>{{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1400)}};navigator.clipboard?navigator.clipboard.writeText(t.value).then(ok,()=>{{document.execCommand('copy');ok()}}):(document.execCommand('copy'),ok())}})</script>""")
Z = os.path.join(R, "dist", "itch-kit.zip")
with zipfile.ZipFile(Z, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(glob.glob(K + "/**/*", recursive=True)):
        if os.path.isfile(f): z.write(f, "itch-kit/" + os.path.relpath(f, K)); print(os.path.relpath(f, K), round(os.path.getsize(f) / 1e6, 2), "MB")
print("zip", round(os.path.getsize(Z) / 1e6, 1), "MB")
