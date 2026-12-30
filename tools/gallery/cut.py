#!/usr/bin/env python3
"""What happens inside a game, cut out of a film of the game being played.   python3 tools/gallery/cut.py GAMES_DIR FRAMES_DIR
   GAMES_DIR/<game>/*.webm: made by running tools/qa/play.js with a recording page. The places are in tools/gallery/cuts.json: key, game, from, to (seconds)"""
import glob, json, os, shutil, subprocess, sys
A, F = sys.argv[1:3]
for key, (game, a, b) in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cuts.json"))).items():
    v = sorted(glob.glob(f"{A}/{game}/*.webm"), key=os.path.getmtime)[-1]; d = f"{F}/{key}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", v, "-vf", "fps=10,scale=288:512", "-start_number", "0", "-q:v", "3", d + "/%03d.jpg"], check=True)
