#!/usr/bin/env python3
"""Nacht, Chapters XIV to XXIII: three of the five new frights made to move (bought with assets/art33_manifest.json). usage: gen_nin.py mrsb|ceiling|eliz2"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image
D = "assets/raw/nin/"
JOBS = {  # the picture, the first line of it that is used (216 by 256 of it), how many frames, the words
    "mrsb": ("n_in_mrsb_0", 96, 16, "She slowly closes her enormous mouth. Her long lower jaw rises smoothly all the way up, the black opening grows smaller and smaller, the stretched cheeks relax, until her chin is of the ordinary size and her lips are quite closed in a small pleased smile. Her head, eyes, cap, shoulders and dress do not move at all. The camera does not move.", "a middle-aged lady in a frilled white cap", "her mouth is stretched open as far as her chest"),
    "ceiling": ("n_in_ceiling_0", 116, 20, "She turns over upon the ceiling and scuttles very fast like a spider towards the viewer, her long arms and legs going one after another, her face always looking at us; then she lets go of the ceiling and drops straight down upon the viewer, growing larger and larger very quickly, her white face and hanging hair filling the picture. The ceiling and the camera do not move.", "a thin pale young lady in a long grey-white gown, clinging to a gilded plaster ceiling and seen from the floor below", "holding on to the ceiling with her hands and feet, her head hanging down"),
    "eliz": ("n_in_eliz_0", 128, 16, "Two very long, very thin grey-white hands with long jointed fingers come slowly into the picture from the lower left corner and the lower right corner, from the viewer's own side, reaching past the viewer, and take her gently by both shoulders. She shrinks back a little, trembling, her eyes still fixed on the upper right. The camera does not move.", "a frightened dark-haired young woman in a cream dress before a black background", "one hand lifted to her chin, looking at the upper right corner"),
}
JOBS["eliz2"] = ("n_in_eliz_0", 128, 16, "Four long thin charcoal-black hands with black nails reach slowly into the picture from its left and right edges and from its lower corners, fingers spread and creeping, and take hold of her shoulders and arms. She shrinks and trembles. Her eyes stay fixed on the upper right. The camera does not move.", "a frightened dark-haired young woman in a cream dress before a black background", "one hand lifted to her chin, looking at the upper right corner")
LAST = {"eliz2": "elast40_0"}  # where it is to end: an edit of the first picture (1 generation)
for k in sys.argv[1:]:
    src, y, n, words, who, pose = JOBS[k]; Image.open(f"assets/raw/art/{src}.png").convert("RGB").crop((0, y, 216, y + 256)).save(D + k + "_first.png")
    r = pl.run("/animate-pixminimax", {"first_frame": pl.b64img(D + k + "_first.png"), "description": words, "frame_count": n, "seed": 33, "no_background": False, "subject_description": who, "initial_pose": pose, "view": "side", "direction": "south", **({"last_frame": pl.b64img(D + LAST[k] + ".png")} if k in LAST else {})})
    print(k, r.get("status"), json.dumps(r.get("usage")), len(pl.save_images(r, D + k)) or json.dumps(r)[:500])
