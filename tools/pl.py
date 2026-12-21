#!/usr/bin/env python3
"""Tiny PixelLab v2 client. Auth is added by the environment's proxy."""
import json, sys, time, base64, urllib.request, os

BASE = "https://api.pixellab.ai/v2"

def req(method, path, body=None, timeout=300):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(BASE + path, data=data, method=method,
                               headers={"Content-Type": "application/json",
                                        "Authorization": "Bearer proxy-injected"})
    try:
        with urllib.request.urlopen(r, timeout=timeout) as f:
            return json.loads(f.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code} {path}: {e.read()[:800].decode(errors='replace')}")

def wait(job_id, every=5, limit=900):
    t0 = time.time()
    while True:
        j = req("GET", f"/background-jobs/{job_id}")
        st = j.get("status")
        if st in ("completed", "failed", "cancelled"):
            return j
        if time.time() - t0 > limit:
            raise SystemExit(f"timeout {job_id}")
        time.sleep(every)

def run(path, body):
    r = req("POST", path, body)
    jid = r.get("background_job_id") or r.get("job_id")
    if not jid:
        return r
    return wait(jid)

def b64img(path):
    return {"type": "base64", "base64": base64.b64encode(open(path, "rb").read()).decode()}

def save_images(obj, prefix):
    """Find every base64 image in a response and save it as prefix_N.png."""
    out = []
    def walk(o):
        if isinstance(o, dict):
            if o.get("type") == "base64" and isinstance(o.get("base64"), str) and len(o["base64"]) > 100:
                out.append(o["base64"])
            else:
                for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(obj)
    paths = []
    for i, b in enumerate(out):
        p = f"{prefix}_{i}.png" if len(out) > 1 else f"{prefix}.png"
        if b.startswith("data:"): b = b.split(",", 1)[1]
        open(p, "wb").write(base64.b64decode(b)); paths.append(p)
    return paths

if __name__ == "__main__":
    # usage: pl.py POST /path body.json outprefix
    m, path, bodyf, prefix = sys.argv[1:5]
    body = json.load(open(bodyf))
    res = run(path, body) if m == "POST" else req("GET", path)
    ps = save_images(res, prefix)
    slim = json.dumps(res)[:600]
    print("saved:", ps); print(slim if not ps else "")
