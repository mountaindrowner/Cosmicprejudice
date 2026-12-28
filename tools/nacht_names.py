#!/usr/bin/env python3
"""Nacht: names that can be spoken. The names themselves are kept out of the repository and out of the page: only a number made from each is written down.
assets/raw/names/names.json: {name: {say: how the voice is to read it, also: [other spellings]}}
assets/raw/names/<name>_<a|b|c>.mp3: the recordings, as they came
Writes game/assets/nacht/nb_n<number>_<a|b|c>.mp3, and the table in game/js/nacht/names.js. A name wanting any of its three recordings is left out.
usage: nacht_names.py          nacht_names.py lines   (what is to be recorded, and its length)"""
import json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, "assets/raw/names"); O = os.path.join(R, "game/assets/nacht")
def num(s):  # the same sum is in names.js
    h = 2166136261
    for c in s: h = (h ^ ord(c)) * 16777619 & 0xFFFFFFFF
    d = "0123456789abcdefghijklmnopqrstuvwxyz"; o = ""
    while h: h, r = divmod(h, 36); o = d[r] + o
    return o
# a: close. b: somebody calling, elsewhere in the house. c: two people, talking of whoever it is
SAY = {"a": ("VOICE", "[whispering, close, coaxing] {}..."), "b": ("MRSB", "[calling from another room, cheerful] {}?"), "c": ("LONG", "[murmuring aside, low, polite] Is that {}? No, no. Not yet.")}
N = json.load(open(os.path.join(D, "names.json")))
if sys.argv[1:] == ["lines"]:
    for n, v in N.items():
        for k, (who, t) in SAY.items(): s = t.format(v["say"]); print(n, k, who, len(s), s)
    print("characters", sum(len(t.format(v["say"])) for v in N.values() for _, t in SAY.values())); sys.exit()
def loud(f): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "apad=pad_dur=1,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
table = {}
for n, v in N.items():
    src = {k: os.path.join(D, f"{n}_{k}.mp3") for k in SAY}
    if not all(map(os.path.exists, src.values())): continue
    for k, f in src.items():
        dst = os.path.join(O, f"nb_n{num(n)}_{k}.mp3")
        if not os.path.exists(dst): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-map_metadata", "-1", "-af", f"volume={-23 - loud(f):.1f}dB,alimiter=limit=0.9:level=false,silenceremove=start_periods=1:start_threshold=-45dB", "-ar", "44100", "-ac", "1", "-b:a", "64k", dst], check=True)
    for s in [n] + v["also"]: table[num(s)] = num(n)
p = os.path.join(R, "game/js/nacht/names.js"); s = open(p).read(); s = re.sub(r"const SPOKEN = \{.*?\};", lambda m: "const SPOKEN = " + json.dumps(table).replace('"', "'") + ";", s, count=1); open(p, "w").write(s); print(len(set(table.values())), "names")
