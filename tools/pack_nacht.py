#!/usr/bin/env python3
"""Nacht's pictures and sounds in two files, because the page's host takes no more than 512 of them: game/js/nacht/pack.js (the pictures, in base64, and where each
sound lies) and game/assets/pack/nacht.mp3 (the sounds, end to end). The separate files stay in the repository: they are the source. The four that the other game's
title page asks for (js/door.js) are served as they are. tools/build_nacht.py runs this; run it again after tools/nacht_names.py."""
import base64, json, os
G = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "game"); D = os.path.join(G, "assets/nacht"); LOOSE = {"n_title.png", "n_title1.png", "n_title2.png", "n_peep.png"}
pics, where, out = {}, {}, b""
for n in sorted(os.listdir(D)):
    b = open(os.path.join(D, n), "rb").read(); k = "assets/nacht/" + n
    if n.endswith(".mp3"): where[k] = ["nacht", len(out), len(b)]; out += b
    elif n.endswith(".png") and n not in LOOSE: pics[k] = base64.b64encode(b).decode()
open(os.path.join(G, "assets/pack/nacht.mp3"), "wb").write(out); J = lambda o: json.dumps(o, separators=(",", ":"))
open(os.path.join(G, "js/nacht/pack.js"), "w").write("// made by tools/pack_nacht.py: Nacht's pictures, and where its sounds lie in assets/pack/nacht.mp3\nObject.assign(IMGPACK, " + J(pics) + ");\nObject.assign(DATA.pack, " + J(where) + ");\n")
print(len(pics), "pictures and", len(where), "sounds in two files")
