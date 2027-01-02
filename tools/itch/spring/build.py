"""The body of the shop page: dist/itch-page/ and dist/itch-page.zip.
   NODE_PATH=$(npm root -g) node tools/itch/spring/pictures.js && python3 tools/itch/spring/build.py
page.html (ours) has {{picture|what it shows}} where each picture goes. Two things are made of it:
  page.html   what is pasted into the description, with a plain line to be replaced by each picture
  GUIDE.html  the steps, the colours to enter, a button that copies the page, and the page as it will look."""
import re, html, shutil
from pathlib import Path
H = Path(__file__).parent; R = H.parents[2]; O = R / 'dist/itch-page'; src = (H / 'page.html').read_text()
SLOT = re.compile(r'\{\{(.+?)\|(.+?)\}\}')
names = [m[0] for m in SLOT.findall(src)]
for n in names + ['1-banner.png']: assert (O / 'pictures' / n).exists(), n
left = set(re.findall(r'</?([a-z0-9]+)', src)) - {'p', 'h2', 'strong', 'em', 'ul', 'li', 'details', 'summary'}
assert not left and 'style=' not in src and 'class=' not in src, left  # only what the shop is known to keep
paste = SLOT.sub(lambda m: f'<p><strong>[ PICTURE: {m[1]} ]</strong></p>', src); (O / 'page.html').write_text(paste)
shown = SLOT.sub(lambda m: f'<p><img src="pictures/{m[1]}" alt="{html.escape(m[2])}"></p>', src)
COL = [('Background', '#cfe0c4', 'the lawn, round the outside'), ('Page background (the second one)', '#fbf8ee', 'cream; the pictures melt into this, so please enter it exactly'), ('Text', '#3b2a30', 'dark plum'), ('Links', '#7a1f3d', 'the burgundy of the title'), ('Buttons', '#7a1f3d', 'the same')]
def wrap(body): return f'''<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The itch.io page</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#cfe0c4;color:#3b2a30;font:17px/1.55 Lato,"Helvetica Neue",Arial,sans-serif}}main{{max-width:960px;margin:0 auto;background:#fbf8ee;padding:20px}}img{{max-width:100%;height:auto;display:block;margin:0 auto}}h1,h2{{color:#7a1f3d;line-height:1.25}}h2{{font-size:27px;margin:34px 0 10px}}a{{color:#7a1f3d}}li{{margin:7px 0}}summary{{cursor:pointer;padding:9px 0}}details p{{margin:2px 0 12px 18px}}
.note{{max-width:960px;margin:0 auto;padding:22px 20px 30px}}.note h1{{margin:0 0 6px}}button{{font:700 17px/1 inherit;font-family:inherit;color:#fff;background:#7a1f3d;border:0;border-radius:4px;padding:16px 24px;cursor:pointer;min-height:48px}}table{{border-collapse:collapse;width:100%;background:#fbf8ee}}td{{padding:9px 10px;border-bottom:1px solid #d9cfc0;vertical-align:middle}}code{{font-size:16px;white-space:nowrap}}.sw{{width:44px;height:30px;border:1px solid #3b2a3055}}textarea{{width:100%;height:120px;margin-top:12px;font:13px/1.4 monospace}}@media(max-width:600px){{td:last-child{{display:none}}}}.play{{background:#1c1512;color:#e6d6b4;text-align:center;padding:90px 20px;margin:0 0 20px}}</style>{body}</html>'''
guide = f'''<div class="note"><h1>The page beneath the game</h1><p>Three steps, and then the page as it should look.</p>
<h2>1. Enter the colours</h2><p>On your game's page, choose <strong>Edit theme</strong>. The names there may differ a little from these.</p><table>{''.join(f'<tr><td><div class="sw" style="background:{c}"></div></td><td>{n}</td><td><code>{c}</code></td><td>{w}</td></tr>' for n, c, w in COL)}</table><p>In the same place, set <code>pictures/1-banner.png</code> as the <strong>banner</strong>. A wide, plain font suits the text; the pictures bring the old lettering with them.</p>
<h2>2. Paste the words</h2><p>Choose <strong>Edit game</strong>, go to <strong>Description</strong>, and press the button that shows the HTML (it looks like <code>&lt;&gt;</code>). Paste, then press it again.</p><p><button id="c">Copy the page</button></p><textarea id="t" readonly>{html.escape(paste)}</textarea>
<h2>3. Put the pictures in</h2><p>You will see {len(names)} lines such as <strong>[ PICTURE: {names[0]} ]</strong>. Delete each one, and with the cursor left where it was, use the picture button to upload the file of that name from the <code>pictures</code> folder. Then save.</p>
<p>If you leave the Screenshots box empty, the words should have the whole width to themselves. With screenshots, itch puts them in a column beside the words.</p><h2>How it should look</h2></div>
<main><img src="pictures/1-banner.png" alt="Things Not Spoken Of"><div class="play">Your game appears here</div>{shown}</main>
<script>document.getElementById('c').onclick=async e=>{{const t=document.getElementById('t');t.select();let ok=false;try{{await navigator.clipboard.writeText(t.value);ok=true}}catch(_){{ok=document.execCommand('copy')}}e.target.textContent=ok?'Copied':'Select the words below and copy them'}}</script>'''
(O / 'GUIDE.html').write_text(wrap(guide))
print(shutil.make_archive(str(R / 'dist/itch-page'), 'zip', R / 'dist', 'itch-page'), len(names), 'pictures in the page')
