"""Small sounds made here, not recorded: the harpsichord and bells that say 'well done', and the cards.  python3 tools/make_sounds.py"""
import numpy as np, wave
SR = 44100; rng = np.random.default_rng(7)
N = {n: 440 * 2 ** ((i - 9) / 12) for i, n in enumerate('C Cs D Ds E F Fs G Gs A As B'.split())}
f = lambda s: N[s[:-1]] * 2 ** (int(s[-1]) - 4)
def pluck(fr, d=1.2, bright=.5, vol=1):
    """a plucked string: a click of noise going round and round, dulling as it goes; two strings an octave apart, as on a harpsichord"""
    n = int(SR * d); out = np.zeros(n)
    for m, v in ((1, 1), (2, .45)):
        p = int(SR / (fr * m)) + 1; buf = rng.uniform(-1, 1, p); buf = np.convolve(np.tile(buf, 3), [.25, .5, .25], 'same')[p:2 * p] * bright + buf * (1 - bright); o = np.empty(n)
        for i in range(0, n, p):
            k = min(p, n - i); o[i:i + k] = buf[:k]; buf = .996 * (buf * .55 + np.roll(buf, 1) * .45)
        x = np.arange(n) * ((p + .45) * fr * m / SR); out += v * np.interp(x, np.arange(n), o, right=0)      # drawn in to the exact pitch
    return out * vol * np.minimum(1, np.arange(n) / 60)
def bell(fr, d=1.6, vol=1):
    t = np.arange(int(SR * d)) / SR; return vol * sum(a * np.sin(2 * np.pi * fr * r * t) * np.exp(-t * k) for r, a, k in ((1, .6, 3), (2.0, .35, 4.5), (2.76, .22, 7), (5.4, .12, 12)))
def mix(d, parts):
    o = np.zeros(int(SR * d))
    for at, s in parts: i = int(at * SR); k = min(len(s), len(o) - i); o[i:i + k] += s[:k]
    for dl, g in ((.031, .18), (.053, .13), (.089, .09), (.127, .06)): i = int(dl * SR); o[i:] += o[:-i] * g      # a small panelled room
    return o
def save(name, o, peak=.8):
    k = int(.03 * SR); o = o.copy(); o[-k:] *= np.linspace(1, 0, k); o = o / np.abs(o).max() * peak; w = wave.open(f'assets/raw/sfx/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype('<i2').tobytes()); w.close(); print(name, round(len(o) / SR, 2))
# one good thing done: two notes and a bell. The game plays it a little higher each time running
save('good', mix(1.0, [(0, pluck(f('G4'), .8, .5, .7)), (.07, pluck(f('D5'), .9, .4, .9)), (.07, bell(f('D6'), .9, .3))]))
# a whole part of a game done: a run up the chord
save('grand', mix(2.2, [(i * .075, pluck(f(n), 1.6, .4, .8)) for i, n in enumerate(['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'])] + [(.53, bell(f('G6'), 1.5, .5)), (.53, bell(f('D6'), 1.5, .35)), (.55, pluck(f('G2'), 1.6, .6, .7))]))
# the game won: a flourish and a cadence
T = .11; run = ['D4', 'G4', 'B4', 'D5', 'C5', 'A4', 'Fs4', 'A4', 'D5', 'Fs5']; W = [(i * T, pluck(f(n), 1.1, .4, .75)) for i, n in enumerate(run)]; e = len(run) * T + .04
W += [(e + i * .018, pluck(f(n), 2.4, .4, .8)) for i, n in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'G5'])] + [(e + .02, bell(f('G5'), 2.2, .5)), (e + .15, bell(f('B5'), 2, .4)), (e + .28, bell(f('D6'), 2, .4)), (e + .41, bell(f('G6'), 2, .45))]
save('flourish', mix(3.7, W))
# not that one: two low notes, not unkindly
save('wrong', mix(.9, [(0, pluck(f('Ds3'), .8, .7, .9)), (.12, pluck(f('D3'), .8, .7, 1)), (0, pluck(f('Gs2'), .8, .8, .5))]))
# a card put down on baize; a card taken in; a coin of mother of pearl
def noise(d, lo, hi, k):
    n = int(SR * d); s = np.fft.rfft(rng.normal(size=n)); q = np.fft.rfftfreq(n, 1 / SR); s *= np.exp(-((np.log(q + 1) - np.log((lo * hi) ** .5)) / np.log(hi / lo) * 2) ** 2); o = np.fft.irfft(s, n); return o / np.abs(o).max() * np.exp(-np.arange(n) / SR * k)
save('cardput', mix(.32, [(0, noise(.12, 1500, 7000, 60) * .5), (.055, noise(.2, 90, 500, 45)), (.055, noise(.12, 1200, 5000, 90) * .7)]), .7)
save('cardturn', mix(.3, [(0, noise(.09, 2500, 9000, 40) * .6), (.07, noise(.06, 3000, 10000, 70)), (.1, noise(.15, 200, 1200, 50) * .6)]), .6)
def tick(fr, v): return bell(fr, .25, v) * np.exp(-np.arange(int(SR * .25)) / SR * 16)
save('counter', mix(.5, [(0, tick(2900, .8)), (.045, tick(3700, .7)), (.1, tick(3300, .5)), (.16, tick(4100, .3))]), .5)
save('plop', mix(.5, [(0, np.sin(2 * np.pi * np.cumsum(np.linspace(260, 900, int(SR * .09))) / SR) * np.hanning(int(SR * .09))), (.05, noise(.3, 500, 2500, 22) * .5)]), .7)
save('stamp', mix(.4, [(0, noise(.3, 60, 300, 24)), (0, noise(.08, 800, 3500, 70) * .8)]), .85)
