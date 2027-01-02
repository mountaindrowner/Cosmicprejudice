#!/usr/bin/env python3
"""NACHT: who is calling (js/nacht/telephone.js). Nothing here was bought for it.
  n_caller.png    the man himself, the whole screen high, lit from below by his own telephone: assets/raw/art/n_peep2_0.png, who was painted early on and never used
  n_callroom.png  what is behind him: a room, out of focus, with the candles out
  nb_whisper.mp3  whispering. Recordings we have, with the voice taken out of them and breath put in its place (the shape of the mouth is kept: linear prediction),
                  several at once, so that one cannot quite make out any of it
  nb_thereyou.mp3 the same done to Mr. Wickham's "There you are", to lie under his own voice
What is whispered, when, how loud and how fast: assets/nacht_whisper.json. tools/build_nacht.py runs this."""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageFilter
from scipy.linalg import solve_toeplitz
from scipy.signal import lfilter, butter, sosfilt
from scipy.io import wavfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = R + "/assets/raw/art/"; OUT = R + "/game/assets/nacht/"; SND = R + "/assets/raw/nsfx/"; os.makedirs(SND, exist_ok=True)

# ---------- the man ----------
def epx3(a):  # three times as large, and the corners cut, so that his dots are of the size of everybody's
    h, w = a.shape[:2]; p = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode="edge").astype(int); o = np.repeat(np.repeat(a, 3, 0), 3, 1)
    for y in range(h):
        for x in range(w):
            A, B, C, D, E, F, G, H, I = (tuple(p[y + j, x + i]) for j in range(3) for i in range(3)); Y, X = y * 3, x * 3
            if B != H and D != F:
                if D == B: o[Y, X] = D
                if (D == B and E != C) or (B == F and E != A): o[Y, X + 1] = B
                if B == F: o[Y, X + 2] = F
                if (D == B and E != G) or (D == H and E != A): o[Y + 1, X] = D
                if (B == F and E != I) or (H == F and E != C): o[Y + 1, X + 2] = F
                if D == H: o[Y + 2, X] = D
                if (D == H and E != I) or (H == F and E != G): o[Y + 2, X + 1] = H
                if H == F: o[Y + 2, X + 2] = F
    return o
src = np.array(Image.open(ART + "n_peep2_0.png").convert("RGBA")); src[src[..., 3] < 128] = 0; src[src[..., 3] >= 128, 3] = 255
big = epx3(src).astype(float); big = big[:, 84:300]                     # 216 across, 384 high; his eyes at about a third of it
al = big[..., 3] / 255; H, W = al.shape; yy, xx = np.mgrid[0:H, 0:W]
# one light, and it is the telephone, held low before him: the chin and the under side of the brow have most of it, the crown and the ears go off into the dark
cx = 108; lamp = np.exp(-(((xx - cx) / 78.) ** 2 + ((yy - 226) / 128.) ** 2)); k = .16 + .98 * lamp
lum = big[..., :3].mean(2, keepdims=True); rgb = (big[..., :3] * .45 + lum * .55) * np.array([.86, .99, 1.1]) * k[..., None]
fade = np.clip((H - 4 - yy) / 74., 0, 1) ** 1.2                          # he has no edge at the bottom: he goes off into the dark
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255 * fade]).astype(np.uint8)).save(OUT + "n_caller.png", optimize=True)
room = Image.open(R + "/game/assets/nacht/n_netherfield_drawing.png").convert("RGB").resize((216, 384)); r = np.array(room.filter(ImageFilter.GaussianBlur(3.2))).astype(float)
r = r * np.array([.86, 1.02, 1.2]) * (.35 + .65 * np.exp(-(((xx - 108) / 120.) ** 2 + ((yy - 170) / 190.) ** 2)))[..., None]
Image.fromarray(np.clip(r, 0, 255).astype(np.uint8)).quantize(64).convert("RGB").save(OUT + "n_callroom.png", optimize=True)

# ---------- the whispering ----------
SR = 24000
def load(i, a=0, b=None):
    q = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{R}/assets/raw/vo/{i}.mp3", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(q, np.float32).astype(float); return x[int(a * SR):int(b * SR) if b else None]
def whisper(x, seed, rate=1.0):
    g = np.random.default_rng(seed); x = lfilter([1, -.94], [1], x); n = int(.03 * SR); hop = n // 4; p = 26; w = np.hanning(n); out = np.zeros(int(len(x) / rate) + n * 2); top = np.sqrt((x ** 2).mean())
    for j, s in enumerate(range(0, len(out) - n * 2, hop)):
        i = int(s * rate); f = x[i:i + n]
        if len(f) < n: break
        f = f * w; e = np.sqrt((f ** 2).mean())
        if e < top * .03: continue
        c = np.correlate(f, f, "full")[n - 1:n + p]; c[0] *= 1.0005; c[0] += 1e-9
        a = solve_toeplitz(c[:p], c[1:p + 1]); a = a * .992 ** np.arange(1, p + 1)
        y = lfilter([1], np.r_[1, -a], g.standard_normal(n + 200))[200:] * w; y *= e / (np.sqrt((y ** 2).mean()) + 1e-9); out[s:s + n] += y
    y = sosfilt(butter(2, [260, 7600], "band", fs=SR, output="sos"), out); return y / np.abs(y).max()
def save(y, name):
    wavfile.write(SND + name + ".wav", SR, (np.clip(y, -1, 1) * 32000).astype(np.int16))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SND + name + ".wav", "-ar", "44100", "-ac", "1", "-b:a", "80k", OUT + name + ".mp3"], check=True)
L = 6.4; mix = np.zeros(int(L * SR)); T = json.load(open(R + "/assets/nacht_whisper.json"))
for i, (line, at, vol, rate) in enumerate(T):
    y = whisper(load(line), i, rate) * vol; s = int(at * SR); y = y[:max(0, len(mix) - s)]; mix[s:s + len(y)] += y
t = np.arange(len(mix)) / SR; mix *= np.clip(t / .9, .0, 1) * np.clip((L - t) / .12, 0, 1)   # it comes up out of nothing; and it stops all at once
save(mix / np.abs(mix).max() * .8, "nb_whisper"); save(whisper(load("c6a_13"), 9, .9) * .8, "nb_thereyou")
