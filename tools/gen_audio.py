#!/usr/bin/env python3
"""Generate music and sfx with PixelLab from assets/audio_manifest.json."""
import json, os, sys, time, urllib.request, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__)); import pl
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, "assets/audio_manifest.json")))

def dl(url, path):
    import subprocess
    subprocess.run(["curl", "-sfL", "-m", "120", "-o", path, url], check=True)

def music(name, spec, ids=None):
    out = os.path.join(ROOT, "assets/raw/music", name)
    if os.path.exists(out + "_t1.mp3"): return name, "skip"
    if not ids:
        body = dict(spec); body.setdefault("instrumental", True); body["name"] = name
        r = pl.req("POST", "/music", body); ids = [s["id"] for s in r["songs"]]
    done = {}
    t0 = time.time()
    while len(done) < len(ids) and time.time() - t0 < 600:
        for k, i in enumerate(ids):
            if i in done: continue
            s = pl.req("GET", f"/music/{i}")
            s = s.get("song", s)
            if s.get("audio_url"):
                dl(s["audio_url"], f"{out}_t{k+1}.mp3"); done[i] = s.get("duration_ms")
            elif s.get("status") in ("failed", "error"):
                done[i] = "FAILED"
        time.sleep(10)
    return name, json.dumps(done)

def sfx(name, spec):
    out = os.path.join(ROOT, "assets/raw/sfx", name + ".wav")
    if os.path.exists(out): return name, "skip"
    r = pl.req("POST", "/sound-effects", {"prompt": spec["prompt"], "seconds": spec["seconds"], "name": name})
    sid = r.get("id") or (r.get("sound_effect") or {}).get("id")
    jid = r.get("background_job_id")
    t0 = time.time()
    while time.time() - t0 < 300:
        s = pl.req("GET", f"/sound-effects/{sid}") if sid else pl.req("GET", f"/background-jobs/{jid}")
        s = s.get("sound_effect", s)
        url = s.get("audio_url") or (s.get("last_response") or {}).get("audio_url")
        if url: dl(url, out); return name, "ok"
        if s.get("status") in ("failed", "error"): return name, "FAILED " + json.dumps(s)[:200]
        time.sleep(4)
    return name, "timeout " + json.dumps(r)[:300]

if __name__ == "__main__":
    only = sys.argv[1:]
    jobs = []
    with cf.ThreadPoolExecutor(8) as ex:
        for n, s in M["music"].items():
            if not only or n in only: jobs.append(ex.submit(music, n, s, s.get("_ids")))
        for n, s in M["sfx"].items():
            if not only or n in only: jobs.append(ex.submit(sfx, n, s))
        for j in cf.as_completed(jobs):
            try: print(*j.result(), flush=True)
            except BaseException as e: print("ERR", e, flush=True)
