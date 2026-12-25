"""A small silver table-bell, shaken by the handle for a moment and let ring. Made here, not bought.   python3 tools/teabell.py"""
import numpy as np, wave
R = 44100; n = int(R * 2.3); t = np.arange(n) / R; out = np.zeros(n); rng = np.random.default_rng(4)
# where the clapper meets the side, to and fro: quick, a little uneven, dying away
hits = [(.02, .7), (.11, 1), (.195, .85), (.285, 1), (.37, .82), (.46, .95), (.55, .75), (.645, .8), (.75, .5), (.87, .28)]
for i, (at, a) in enumerate(hits):
    k = int(at * R); u = t[:n - k]; side = 1 + .004 * (i % 2)
    for f, g, d in [(2093, 1, .55), (2101, .55, .6), (4290, .5, .3), (5630, .42, .22), (8120, .24, .1), (11050, .12, .05)]:
        out[k:] += a * g * np.sin(2 * np.pi * f * side * u + i) * np.exp(-u / d) * np.minimum(1, u / .0008)
    c = int(.004 * R); out[k:k + c] += a * .5 * rng.normal(size=c) * np.linspace(1, 0, c) ** 2   # the tap itself
out *= np.minimum(1, (t[-1] - t) / .25); out /= abs(out).max() / .6
with wave.open('assets/raw/sfx/teabell.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype('<i2').tobytes())
