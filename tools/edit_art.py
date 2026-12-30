#!/usr/bin/env python3
"""Nacht: our own pictures, repainted. Reads "edits" from a manifest (assets/art21_manifest.json):
{id, src (a picture in game/assets/img, "port:NAME", a path, or several of these), desc, w, h, box: [x, y, w, h] a piece of it only, nobg, seed}
usage: edit_art.py [id ...]   (no ids = everything missing). Results go to assets/raw/art, as the others do."""
import io, json, os, sys, base64, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(R, "assets/raw/art")
M = json.load(open(os.path.join(R, os.environ.get("MANIFEST", "assets/art21_manifest.json"))))
def job(a):
    if any(os.path.exists(os.path.join(OUT, a["id"] + q + ".png")) for q in ("", "_0")) and a["id"] not in sys.argv[1:]: return a["id"], "skip"
    frames = []
    for src in a["src"] if isinstance(a["src"], list) else [a["src"]]:  # up to four small ones at once, for the price of one
        if src.startswith("port:"): im = Image.open(os.path.join(R, "game/assets/port", src[5:] + ".png")).convert("RGBA").crop((0, 0, 128, 128))
        else: im = Image.open(os.path.join(R, src if "/" in src else os.path.join("game/assets/img", src + ".png"))).convert("RGBA")
        if a.get("box"): x, y, w, h = a["box"]; im = im.crop((x, y, x + w, y + h))
        if a.get("scale"): im = im.resize((round(im.width * a["scale"]), round(im.height * a["scale"])), Image.NEAREST)
        w, h = a.get("w", im.width), a.get("h", im.height); b = io.BytesIO(); im.save(b, "PNG")
        frames.append({"image": {"type": "base64", "base64": base64.b64encode(b.getvalue()).decode()}, "width": im.width, "height": im.height})
    body = {"method": "edit_with_text", "description": a["desc"], "image_size": {"width": w, "height": h}, "no_background": a.get("nobg", False), "edit_images": frames}
    if a.get("seed") is not None: body["seed"] = a["seed"]
    try: res = pl.run("/edit-images-v2", body)
    except SystemExit as e: return a["id"], f"ERR {e}"
    ps = pl.save_images(res, os.path.join(OUT, a["id"]))
    return a["id"], f"{len(ps)} imgs {json.dumps(res.get('usage'))}" if ps else "NOIMG " + json.dumps(res)[:300]
want = [a for a in M["edits"] if not sys.argv[1:] or a["id"] in sys.argv[1:]]
with cf.ThreadPoolExecutor(5) as ex:
    for i, r in ex.map(job, want): print(i, r, flush=True)
