#!/usr/bin/env python3
"""Chapters XVI to XXIII for the game: reads design/script_16_23.txt and design/game_lines_16_23.json, writes design/script_16_23.json and game/js/data3.js. Only the words; how they are staged is in game/js/chapters3.js."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); cuts = {}; cur = None; page = None
for raw in open(os.path.join(R, "design/script_16_23.txt")):
    s = raw.rstrip("\n")
    if not s.strip() or s.startswith("#"): continue
    if s.startswith("== "): cur = cuts[s[3:].strip()] = []; n = 0; name = s[3:].strip(); continue
    if s.startswith("@ "):
        page = dict(kv.split("=") for kv in s[2:].split()); page["cast"] = page.get("cast", "").split(","); page["lines"] = []; cur.append(page); continue
    m = re.match(r"^([A-Z]+)(?:\[([^\]]*)\])?(?:\{(\w+)\})?\|(.*)$", s); assert m, s
    who, how, own, text = m.groups(); n += not own  # a line put in afterwards carries its own name in braces, so that the others keep theirs
    page["lines"].append([own or f"{name}_{n:02d}", who, text, (f"[{how}] " if how else "") + text])
extra = os.path.join(R, "design/game_lines_16_23.json"); g = json.load(open(extra)) if os.path.exists(extra) else {"game_lines": {}, "voices": {}}
json.dump({"cuts": cuts, **g}, open(os.path.join(R, "design/script_16_23.json"), "w"), ensure_ascii=False, indent=1)
js = {k: [{**{q: v for q, v in p.items() if q != "lines"}, "lines": [[l[0], l[1], l[2], l[2], {}] for l in p["lines"]]} for p in ps] for k, ps in cuts.items()}
open(os.path.join(R, "game/js/data3.js"), "w").write("// made by tools/build_script3.py from design/script_16_23.txt\nconst DATA3 = " + json.dumps(js, ensure_ascii=False, separators=(",", ":")) + ";\nconst LINES3 = " + json.dumps({k: v[:2] for k, v in g["game_lines"].items()}, ensure_ascii=False, separators=(",", ":")) + ";\n")
L = [l for c in cuts.values() for p in c for l in p["lines"]]; G = g["game_lines"]
print(len(L), "story lines,", sum(len(l[3]) for l in L), "characters as recorded;", len(G), "game lines,", sum(len(v[2]) for v in G.values()), "characters")
