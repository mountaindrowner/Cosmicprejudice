#!/usr/bin/env python3
"""The whole game in one file for itch.io (index.html at the top): dist/things-not-spoken-of.zip.
Left out: the other pages and their files, and the small pictures that already travel inside js/imgpack.js."""
import os, sys, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, "game"); OUT = os.path.join(R, "dist", "things-not-spoken-of.zip")
pack = open(os.path.join(G, "js/imgpack.js")).read(); n = 0
page = open(os.path.join(G, "index.html")).read()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with zipfile.ZipFile(OUT, "w") as z:
    for d, _, F in sorted(os.walk(G)):
        for f in sorted(F):
            p = os.path.join(d, f); k = os.path.relpath(p, G).replace(os.sep, "/")
            if f.startswith(".") or "nacht" in k or k == "next.html": continue
            if k.endswith(".js") and k not in page: continue
            if f'"{k}"' in pack: continue
            z.write(p, k, zipfile.ZIP_DEFLATED if k.endswith((".js", ".html", ".css", ".json")) else zipfile.ZIP_STORED); n += 1
print(n, "files", round(os.path.getsize(OUT) / 1e6, 1), "MB")
if n > 1000: sys.exit("itch.io takes no more than 1,000 files")
