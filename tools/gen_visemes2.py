"""Moving mouths for the four people who come in with Volume the Second (3 generations each). Asked for once; what is here already is left alone."""
import sys, json, time, os, base64, concurrent.futures as cf
from PIL import Image
sys.path.insert(0, 'tools'); import pl
def one(ch):
    if os.path.exists(f'assets/raw/art/v_{ch}_rest.png'): return ch, 'here already'
    src, log = f'assets/raw/art/face_{ch}.png', f'assets/raw/art/v_{ch}.job'
    if not os.path.exists(src): Image.open(f'game/assets/port/{ch}.png').convert('RGBA').crop((0, 0, 128, 128)).save(src)
    if os.path.exists(log): jid = open(log).read()
    else: r = pl.req("POST", "/vocal-animation", {"portrait": pl.b64img(src), "mood": "neutral", "viseme_count": 5, "no_background": True, "engine": "pixminimax"}); jid = r.get("background_job_id") or r.get("job_id"); open(log, 'w').write(jid)
    for _ in range(60):
        time.sleep(6); s = pl.req("GET", f"/vocal-animation/{jid}")
        if s.get("status") in ("completed", "failed"): break
    for k, v in (s.get("visemes") or {}).items(): open(f'assets/raw/art/v_{ch}_{k}.png', 'wb').write(base64.b64decode(v['base64']))
    return ch, s.get('status'), list((s.get("visemes") or {}))
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, sys.argv[1:]): print(*r, flush=True)
