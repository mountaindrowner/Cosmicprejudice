#!/usr/bin/env python3
"""Generate art from assets/art_manifest.json with PixelLab generate-image-v2.
usage: gen_art.py [id ...]   (no ids = everything missing)"""
import json, os, sys, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__))
import pl
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/raw/art")
M = json.load(open(os.path.join(ROOT, os.environ.get("MANIFEST","assets/art_manifest.json"))))
STYLE = os.path.join(ROOT, M["style_image"])
PRE = M["prefix"]

def job(a):
    pref = os.path.join(OUT, a["id"])
    if any(f.startswith(a["id"] + "_") or f == a["id"] + ".png" for f in os.listdir(OUT)) and a["id"] not in sys.argv[1:]:
        return a["id"], "skip"
    body = {"description": (a.get("pre", PRE) + " " + a["desc"]).strip(),
            "image_size": {"width": a["w"], "height": a["h"]},
            "no_background": a.get("nobg", False)}
    if a.get("style", True):
        from PIL import Image
        st = os.path.join(ROOT, a["style_image"]) if a.get("style_image") else STYLE  # a room may be painted after an older picture of itself
        im = Image.open(st)
        body["style_image"] = {"image": pl.b64img(st), "size": {"width": im.width, "height": im.height}}
        body["style_options"] = a.get("style_options", {"color_palette": True, "outline": True, "detail": True, "shading": True})
    if a.get("refs"):  # who or what is in it, from pictures we have
        from PIL import Image
        body["reference_images"] = [{"image": pl.b64img(os.path.join(ROOT, r)), "size": dict(zip(("width", "height"), Image.open(os.path.join(ROOT, r)).size))} for r in a["refs"]]
    if a.get("seed") is not None: body["seed"] = a["seed"]
    try:
        res = pl.run("/generate-image-v2", body)
    except SystemExit as e:
        return a["id"], f"ERR {e}"
    ps = pl.save_images(res, pref)
    return a["id"], f"{len(ps)} imgs" if ps else "NOIMG " + json.dumps(res)[:300]

want = [a for a in M["items"] if not sys.argv[1:] or a["id"] in sys.argv[1:]]
with cf.ThreadPoolExecutor(6) as ex:
    for i, r in ex.map(job, want):
        print(i, r, flush=True)
