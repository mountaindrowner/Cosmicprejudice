#!/usr/bin/env python3
"""Download already-generated PixelLab music/sfx by name (no new generations)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import pl
from gen_audio import dl, ROOT
got = 0
r = pl.req("GET", "/music?limit=100")
for s in r.get("songs", r.get("music", [])):
    n = s["name"]; take = 2 if n.endswith("(take 2)") else 1; base = n.replace(" (take 2)", "")
    if base == "tnso_title": base = "title"
    p = os.path.join(ROOT, f"assets/raw/music/{base}_t{take}.mp3")
    if s.get("audio_url") and not os.path.exists(p): dl(s["audio_url"], p); got += 1
r = pl.req("GET", "/sound-effects?limit=100")
for s in r.get("sound_effects", []):
    p = os.path.join(ROOT, f"assets/raw/sfx/{s['name']}.wav")
    if s.get("audio_url") and not os.path.exists(p): dl(s["audio_url"], p); got += 1
print("downloaded", got)
