#!/usr/bin/env python3
"""The whole game in one file for itch.io (index.html at the top): dist/things-not-spoken-of.zip.
With --public: dist/things-not-spoken-of-public.zip, the same without DEV SKIP and without the list of games.
Nacht is inside, and nothing says so: one gets to it from the title page (game/js/door.js).
Left out: next.html, and the small pictures that already travel inside js/imgpack.js."""
import os, sys, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, "game"); PUB = "--public" in sys.argv; OUT = os.path.join(R, "dist", "things-not-spoken-of%s.zip" % ("-public" if PUB else ""))
pack = open(os.path.join(G, "js/imgpack.js")).read() + open(os.path.join(G, "js/nacht/pack.js")).read(); n = 0
page = open(os.path.join(G, "index.html")).read(); nacht = open(os.path.join(G, "nacht.html")).read()
if PUB:
    DEV = '<script src="js/dev.js"></script>\n'; FIRST = '<script src="js/core.js"></script>'; assert page.count(DEV) == 1 and page.count(FIRST) == 1 and nacht.count(FIRST) == 1
    page = page.replace(DEV, "").replace(FIRST, "<script>window.TNSO_PUBLIC = true;</script>\n" + FIRST); nacht = nacht.replace(FIRST, "<script>window.TNSO_PUBLIC = true;</script>\n" + FIRST)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with zipfile.ZipFile(OUT, "w") as z:
    for d, _, F in sorted(os.walk(G)):
        for f in sorted(F):
            p = os.path.join(d, f); k = os.path.relpath(p, G).replace(os.sep, "/")
            if f.startswith(".") or k == "next.html": continue
            if k.endswith(".js") and k not in page + nacht: continue
            if f'"{k}"' in pack: continue
            if k in ("index.html", "nacht.html"): z.writestr(k, page if k == "index.html" else nacht, zipfile.ZIP_DEFLATED); n += 1; continue
            z.write(p, k, zipfile.ZIP_DEFLATED if k.endswith((".js", ".html", ".css", ".json")) else zipfile.ZIP_STORED); n += 1
print(n, "files", round(os.path.getsize(OUT) / 1e6, 1), "MB")
if n > 1000: sys.exit("itch.io takes no more than 1,000 files")
