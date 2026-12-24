#!/usr/bin/env python3
"""Small pictures lie together in one file, as small sounds do: game/js/imgpack.js holds each of them, written out in base64
(a file of pictures end to end is taken for a picture by the page's host, and refused under any other name).
Run again whenever a small picture is added or changed. The separate files stay in the repository (they are the source); a page that
does not load imgpack.js (the other version, the try-out page) goes on reading them one by one."""
import os, json, base64
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(R, "game"); LIMIT = 7000
SKIP = lambda n: n.startswith("n_") or n.startswith("nd_")             # the other version's pictures are not this page's
where, at = {}, 0
for d in ("assets/img", "assets/port"):
    for n in sorted(os.listdir(os.path.join(G, d))):
        p = os.path.join(G, d, n)
        if not n.endswith(".png") or SKIP(n) or os.path.getsize(p) >= LIMIT: continue
        b = open(p, "rb").read(); where[d + "/" + n] = base64.b64encode(b).decode(); at += len(b)
open(os.path.join(G, "js/imgpack.js"), "w").write("// made by tools/pack_img.py: every small picture, in base64\nconst IMGPACK = " + json.dumps(where, separators=(",", ":")) + ";\n")
print(len(where), "pictures,", at, "bytes")
