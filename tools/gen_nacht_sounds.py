#!/usr/bin/env python3
"""The sounds that only Nacht has: assets/nacht_sounds.json -> assets/raw/nsfx/*.wav (kept apart, so that the present game does not take them up)."""
import json, os, sys, time, subprocess, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pl
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(R, "assets/raw/nsfx"); os.makedirs(OUT, exist_ok=True)
S = json.load(open(os.path.join(R, "assets/nacht_sounds.json")))
def one(n):
    out = os.path.join(OUT, n + ".wav")
    if os.path.exists(out): return n, "skip"
    r = pl.req("POST", "/sound-effects", {"prompt": S[n]["prompt"], "seconds": S[n]["seconds"], "name": n}); sid = r.get("id") or (r.get("sound_effect") or {}).get("id"); t0 = time.time()
    while time.time() - t0 < 300:
        s = pl.req("GET", f"/sound-effects/{sid}"); s = s.get("sound_effect", s); url = s.get("audio_url")
        if url: subprocess.run(["curl", "-sfL", "-m", "120", "-o", out, url], check=True); return n, "ok"
        if s.get("status") in ("failed", "error"): return n, "FAILED " + json.dumps(s)[:200]
        time.sleep(4)
    return n, "timeout"
with cf.ThreadPoolExecutor(6) as ex:
    for f in cf.as_completed([ex.submit(one, n) for n in (sys.argv[1:] or S)]):
        try: print(*f.result(), flush=True)
        except BaseException as e: print("ERR", e, flush=True)
