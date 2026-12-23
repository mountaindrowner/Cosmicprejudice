"""look at the company: python3 tools/cast_sheet.py out.png [scale] [glob]"""
import sys, glob, os
from PIL import Image, ImageDraw
out, k, pat = sys.argv[1], int((sys.argv + ['2'])[2]) if len(sys.argv) > 2 else 2, sys.argv[3] if len(sys.argv) > 3 else 'r_south.png'
rows = []
for d in sorted(glob.glob('assets/raw/cast/*/')):
    fs = []
    for q in pat.split(','): fs += sorted(glob.glob(d + q), key=lambda f: (len(f), f))
    if fs: rows.append((os.path.basename(d[:-1]), [Image.open(f).convert('RGBA') for f in fs]))
if '--wrap' in sys.argv: rows = [('', sum([r[1] for r in rows], []))]; n = 10; rows = [('', rows[0][1][i:i + n]) for i in range(0, len(rows[0][1]), n)]
w = max(sum(i.width for i in r[1]) for r in rows) * k; h = sum(max(i.height for i in r[1]) for r in rows) * k
W = Image.new('RGB', (w, h), (110, 78, 60)); y = 0; d = ImageDraw.Draw(W)
for n, r in rows:
    x = 0
    for i in r: W.paste(i.resize((i.width * k, i.height * k), 0), (x, y), i.resize((i.width * k, i.height * k), 0)); x += i.width * k
    d.text((2, y), n, fill='yellow'); y += max(i.height for i in r) * k
W.save(out); print(W.size)
