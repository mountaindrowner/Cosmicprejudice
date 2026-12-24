#!/usr/bin/env python3
"""Makes game/next.html, the page for trying Chapters XI to XV, from the game's own page. The game is not touched."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); p = open(os.path.join(R, "game/index.html")).read()
tag = lambda n: f'<script src="js/{n}.js"></script>\n'
p = re.sub(r'<meta name="claude:search"[^>]*>\n', '', p)
p = p.replace("<title>Things Not Spoken Of</title>", """<title>Things Not Spoken Of: XI to XV</title>
<meta name="claude:search" content="Chapters XI to XV of Things Not Spoken Of, a comic and uneasy pixel-art retelling of Pride and Prejudice to play on a phone: Rosings, the proposal, the letter, Brighton and Pemberley, told in scenes with one short game in each chapter. Played with one finger.">""")
m = '<script src="js/flow.js"></script>\n'; assert p.count(m) == 1
g = [n for n in ("volume2", "manners", "pane", "plan", "sea", "fishing") if os.path.exists(os.path.join(R, f"game/js/games/{n}.js"))]
p = p.replace(m, "".join(tag("games/" + n) for n in g) + m + tag("data2") + tag("chapters2") + tag("next_front")); open(os.path.join(R, "game/next.html"), "w").write(p)
