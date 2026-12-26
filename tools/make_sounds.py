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
# Elizabeth at the instrument at Rosings, 'and played several bars very ill': an old square piano, begun in good order and got wrong
def key(fr, v=.7, d=1.6, off=0):
    """a string struck by a leather hammer. v: how hard; off: how far out of tune, in hundredths of a semitone"""
    fr *= 2 ** (off / 1200); t = np.arange(int(SR * d)) / SR; o = np.zeros(len(t))
    for n in range(1, 19):
        q = fr * n * (1 + .00035 * n * n) ** .5
        if q > 9000: break
        a = abs(np.sin(np.pi * n * .13)) / n ** (1.35 - .55 * v); k = 1.1 + .42 * n + fr / 330
        for c in (-1.6, 1.1): o += a * np.sin(2 * np.pi * q * 2 ** (c / 1200) * t + n) * (.75 * np.exp(-t * k * 1.9) + .25 * np.exp(-t * k * .5))
    h = noise(.05, 300, 2600, 90) * .5 * v; o[:len(h)] += h; e = np.minimum(1, t / .003) * np.clip((d - t) / .09, 0, 1); return o * e * v
def bars(name, d, notes):  # (when, what, how hard, how long)
    o = mix(d, [(at + rng.uniform(0, .012), key(f(n), v, l, rng.uniform(-9, 9))) for at, ns, v, l in notes for n in ns.split()]); o = np.tanh(o / np.abs(o).max() * 2.1); save(name, o, .97)
q = .27
bars('piano_ill', 4.6, [(0, 'G4', .7, .5), (0, 'G2 D3', .6, 1), (q, 'B4', .7, .5), (2 * q, 'D5', .75, .6), (2 * q, 'B3', .5, .5), (3 * q, 'G5', .75, .5), (3 * q, 'D3', .5, .5),      # so far, very well
    (4 * q, 'Fs5 F5', .95, .6), (4 * q, 'C3 Cs3', .85, .8), (5 * q, 'E5', .7, .4), (5 * q, 'As3', .7, .5), (6 * q, 'Ds5 D5', .95, .5), (6 * q, 'Gs2 A2 E3', .85, .8), (6.6 * q, 'D5', .6, .25), (7.2 * q, 'D5', .65, .25),   # she looks for it, and it is not there
    (8 * q, 'Cs5 C5', .9, .5), (8 * q, 'Fs3 G3', .9, .6), (9 * q, 'Gs4 A4 As4', .95, .5), (10.2 * q, 'G4 Gs4 Cs5 D5', 1, 2), (10.2 * q, 'Cs2 D2 Gs2 A2 Ds3', 1, 2.1)])
bars('piano_ill2', 3.1, [(0, 'G4', .7, .5), (0, 'G2 D3', .6, .9), (q, 'B4', .7, .5), (2 * q, 'D5', .75, .5), (3 * q, 'Gs5 G5', .95, .6), (3 * q, 'Cs3 D3 Gs3', .9, .8), (4.4 * q, 'Gs5 A5', .9, .5), (4.4 * q, 'C3 Fs3', .8, .7), (5.6 * q, 'Fs4 G4 C5 Cs5', 1, 1.5), (5.6 * q, 'Ds2 E2 As2 B2', 1, 1.5)])
# a window falling in: the blow, the sheet giving way, the pieces coming down on a floor, and the last few finding their places
rng = np.random.default_rng(23)
def shard(v, big=0):
    """one piece of glass: a few notes that have nothing to do with one another, very high and very soon over"""
    d = rng.uniform(.05, .16) + big * .22; t = np.arange(int(SR * d)) / SR; lo = rng.uniform(1700, 3400) if big else rng.uniform(3000, 7500); o = np.zeros(len(t))
    for r in (1, rng.uniform(1.35, 1.7), rng.uniform(2.1, 2.7), rng.uniform(3, 3.9)):
        if lo * r < 15000: o += rng.uniform(.3, 1) * np.sin(2 * np.pi * lo * r * t + rng.uniform(0, 6)) * np.exp(-t * rng.uniform(24, 60) / (1 + big * 1.6))
    h = noise(.012, 3500, 14000, 300); o[:len(h)] += h * .9; return o * v * np.clip((d - t) / .01, 0, 1)
def pieces(n, at, spread, v, big=0): return [(at + abs(rng.normal(0, spread)), shard(v * rng.uniform(.25, 1), big and rng.random() < big)) for _ in range(n)]
def window(name, d, k):
    P = [(0, noise(.05, 1200, 9000, 70) * 2.6), (0, noise(.16, 180, 900, 40) * 1.3), (.008, noise(.42, 3000, 13000, 11) * 1.5)]                      # it goes
    P += pieces(int(46 * k), .01, .07, .8, .3) + pieces(int(60 * k), .16, .16, .55, .25)                                                              # all of it
    P += [(.34, noise(.1, 700, 6000, 40) * .9)] + pieces(int(44 * k), .34, .1, .7, .35) + pieces(int(26 * k), .62, .28, .34, .15) + pieces(int(9 * k), 1.15, .3, .2)   # and is on the floor
    o = mix(d, P); save(name, np.tanh(o / np.abs(o).max() * 1.8), .8)
window('shatter', 2.3, 1)
# a horse's shoe on wet cobbles: a click with some wood in it, and the stone under it
ring = lambda fr, d, k: np.sin(2 * np.pi * fr * np.arange(int(SR * d)) / SR) * np.exp(-np.arange(int(SR * d)) / SR * k)
save('hoof', mix(.3, [(0, noise(.03, 1400, 6000, 160) * .8), (.002, ring(940, .09, 60) * .55), (.002, ring(1510, .06, 90) * .3), (.004, noise(.12, 110, 520, 50) * .8)]), .75)
