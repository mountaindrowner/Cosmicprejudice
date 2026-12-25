"""The silver cover for the fish, seen from straight above as the plate is: a gadrooned rim, beading, a fluted dome chased with
leaves, and an acanthus handle. Modelled as a relief, lit by the window (upper left) and the kitchen fire (right), brought down to the game's pixels.
   python3 tools/make_soup_cover.py"""
import numpy as np
from PIL import Image
N, K = 124, 6; M = N * K; c = (np.arange(M) + .5) / K - N / 2; X, Y = np.meshgrid(c, c); r = np.hypot(X, Y); th = np.arctan2(Y, X)
dome = lambda q: np.sqrt(np.clip(1 - q, 0, 1)); step = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
RO = 56.
h = np.where(r < RO, 1.2, 0.)
g = (r > 48.5) & (r < RO)                                                        # the rim: gadroons, leaning
lob = 1 - np.abs(((th * 44 / (2 * np.pi) + (r - 52) * .03) % 1) * 2 - 1) ** 2.4; h = np.where(g, 1.2 + 2.7 * dome(((r - 52.2) / 3.9) ** 2) * (.35 + .65 * lob), h)
b = (r > 44.6) & (r <= 48.5); h = np.where(b, 2.2 + 1.3 * dome(((r - 46.6) / 1.7) ** 2) * (.35 + .65 * np.cos(th * 72 / 2) ** 2), h)          # beading
H0 = 26; q = np.clip(r / 44.6, 0, 1); D = 3 + H0 * (1 - q ** 2.7) ** .62
fl = np.cos(th * 16); env = step(24, 31, r) * (1 - step(41, 44, r)); D = D + .55 * fl * env                                       # sixteen broad flutes
for i in range(16):                                                              # chased leaves, lying outwards from the collar
    a = (i + .5) / 16 * 2 * np.pi; u = X * np.cos(a) + Y * np.sin(a); v = -X * np.sin(a) + Y * np.cos(a); L = 5.6; w = 2.9 * np.clip(1 - np.abs((u - 18) / L) ** 1.8, 0, 1) + 1e-6
    k = (np.abs(u - 18) < L) & (np.abs(v) < w); D = D + np.where(k, .85 * dome((v / w) ** 2) - .5 * np.exp(-(v / .35) ** 2), 0)
D = D + .8 * np.exp(-((r - 25.4) / .7) ** 2) + .55 * np.exp(-((r - 12) / .6) ** 2)
h = np.where(r <= 44.6, D, h)
def put(v, m): global h; h = np.where(m, np.maximum(h, v), h)
put(29.5 + 2 * dome((r / 9.5) ** 2) * (.7 + .3 * np.cos(th * 12)), r < 9.5)      # the boss it stands on
t = -.52; u = X * np.cos(t) + Y * np.sin(t); v = -X * np.sin(t) + Y * np.cos(t)     # the handle, across
w = 3.1 + 1.3 * np.cos(u / 14.5 * np.pi) ** 2 * (np.abs(u) < 14.5) + .5 * np.cos(u * 1.5); put(37 + 4 * dome((v / w) ** 2) - .02 * u * u, (np.abs(u) < 15) & (np.abs(v) < w))
for s in (-1, 1):
    e = np.hypot(u - s * 15.2, v); put(34 + 3.6 * dome((e / 4.6) ** 2) - 1.6 * np.exp(-((e - 1.9) / .5) ** 2), e < 4.6)
gy, gx = np.gradient(h, 1 / K); n = np.sqrt(gx ** 2 + gy ** 2 + 1); nx, ny, nz = -gx / n, -gy / n, 1 / n
rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1                           # what the silver looks at
def lamp(ax, ay, az, sh): l = np.sqrt(ax * ax + ay * ay + az * az); return np.clip((rx * ax + ry * ay + rz * az) / l, 0, 1) ** sh
diff = np.clip(nx * -.5 + ny * -.62 + nz * .6, 0, 1); lit = .30 + .44 * diff + .75 * lamp(-.5, -.62, .6, 9) + .5 * lamp(-.5, -.62, .6, 60) + .1 * np.clip(rz, 0, 1)
band = .5 + .5 * np.sin(np.arctan2(ry, rx) * 3 + rz * 5); lit += .11 * (band - .5) * (1 - rz.clip(0, 1)); fire = lamp(.9, .22, .28, 7) * .75
occ = np.zeros_like(h); hh = h[::3, ::3]
for d in (2, 5, 9): occ += np.kron(np.clip((np.roll(np.roll(hh, d * 2, 0), d * 2, 1) - hh) - d * .75, 0, 6) / 6, np.ones((3, 3)))[:M, :M]   # the handle's shadow, away from the window
hold = h > 32.5; lit = np.where(hold, .42 + .62 * diff + .5 * lamp(-.5, -.62, .6, 14), lit); lit *= 1 - .42 * np.clip(occ, 0, 1) * ~hold; al = (r < RO).astype(float)
bx = lambda a: a.reshape(N, K, N, K).mean((1, 3)); A = bx(al); L = bx(lit * al) / np.maximum(A, 1e-6); F = bx(fire * al) / np.maximum(A, 1e-6)
silver = np.array([[int(s[i:i + 2], 16) for i in (0, 2, 4)] for s in ['17130f', '2c2621', '48403a', '6a6055', '8d8273', 'b0a692', 'd2c9b4', 'efe8d4', 'fffdf2']]); warm = np.array([[int(s[i:i + 2], 16) for i in (0, 2, 4)] for s in ['1d120a', '3c2413', '63401f', '8f5f2c', 'b9813d', 'd9a55a', 'eec684', 'fae2b2', 'fff6dc']])
by = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; B = np.tile(by, (N // 4 + 1, N // 4 + 1))[:N, :N]
q = np.clip(((L + F * .35 - .1) / .98 * 9 + B * .35).astype(int), 0, 8); out = np.where((F + B * .12 > .2)[..., None], warm[q], silver[q]); m = A > .5
H = bx((hold).astype(float)) > .5; e = (H & ~(np.roll(H, 1, 0) & np.roll(H, -1, 0) & np.roll(H, 1, 1) & np.roll(H, -1, 1))) & (B > -9); low = e & ~np.roll(H, -1, 0) | e & ~np.roll(H, -1, 1); out[low] = [38, 28, 20]
e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); out[e] = [22, 17, 13]
Image.fromarray(np.dstack([out, m * 255]).astype('uint8'), 'RGBA').save('game/assets/img/so_cloche.png'); print('so_cloche')
