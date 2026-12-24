#!/usr/bin/env python3
"""Chapters XI to XV for the game: puts design/script_11_15.json into game/js/data2.js. Only the words; how they are staged is in game/js/chapters2.js."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s = json.load(open(os.path.join(R, "design/script_11_15.json")))
cuts = {k: [{**{q: v for q, v in p.items() if q != "lines"}, "lines": [[l[0], l[1], l[2], l[2], (l[4] if len(l) > 4 else None) or {}] for l in p["lines"]]} for p in ps] for k, ps in s["cuts"].items()}
open(os.path.join(R, "game/js/data2.js"), "w").write("// made by tools/build_script2.py from design/script_11_15.json\nconst DATA2 = " + json.dumps(cuts, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(sum(len(p["lines"]) for c in cuts.values() for p in c), "lines")
