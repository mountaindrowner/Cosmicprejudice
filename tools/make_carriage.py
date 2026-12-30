"""The Last Carriage (Chapter VII): the pictures bought for it (assets/art32_manifest.json), cut out, set walking, and packed.
   python3 tools/make_carriage.py cut            the people out of their sheets, each on a card 128 x 256, feet at the same place
   python3 tools/make_carriage.py walk ID SEED "words" ["who"]   eight steps from one drawing (a few generations; never asked for twice)
   python3 tools/make_carriage.py turn ID FROM TO N SEED "words"  one drawing into another
   python3 tools/make_carriage.py pack           game/assets/img/cg_*.png, k_carriage.png"""
import sys, os, json; sys.path.insert(0, os.path.dirname(__file__)); import pl, breeches
import numpy as np; from PIL import Image; from scipy import ndimage as nd
A, D, G = 'assets/raw/art/', 'assets/raw/lcar/', 'game/assets/img/'; W, H, FOOT = 128, 256, 254
SHEETS = {'lc_peo1': ['jane', 'sirw', 'mary', 'collins'], 'lc_peo2': ['kitty', 'mrb', 'char', 'long'], 'lc_peo3': ['lydia', 'mrsb', 'harr', 'denny'], 'lc_gents': ['g1', 'g2', 'g3', 'g4']}
def apart(im):
    """whoever is in the picture, from left to right, each whole and alone"""
    a = np.array(im.convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; lab, n = nd.label(nd.binary_dilation(a[..., 3] > 0, iterations=1)); size = nd.sum(a[..., 3] > 0, lab, range(1, n + 1)); big = [i + 1 for i in range(n) if size[i] > 1500]
    for i in range(1, n + 1):     # a feather or a splinter that has come loose belongs to the nearest of them
        if i not in big: cx = nd.center_of_mass(lab == i)[1]; lab[lab == i] = min(big, key=lambda b: abs(nd.center_of_mass(lab == b)[1] - cx))
    out = []
    for b in sorted(big, key=lambda b: nd.center_of_mass(lab == b)[1]): c = a.copy(); c[lab != b] = 0; ys, xs = np.nonzero(c[..., 3]); out.append(Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    return out
def card(im, w=W, h=H, foot=FOOT):
    c = Image.new('RGBA', (w, h)); a = np.array(im)[..., 3] > 0; top = np.nonzero(a[:max(8, im.height // 7)])[1]; c.paste(im, (round(w / 2 - (top.min() + top.max()) / 2), foot - im.height)); return c   # stood so that the head is in the middle
def cut():
    for s, who in SHEETS.items():
        for n, im in zip(who, apart(Image.open(A + s + '.png'))): print(n, im.size, end='  '); card(im).save(D + n + '.png')
def wrong():
    """the four strangers as they are when they come into the light, and the two that come after people"""
    p = apart(Image.open(A + 'lc_wrong_0.png')); a = np.array(p[0]); skin, line = a[7, 42].copy(), np.array([8, 6, 15, 255], np.uint8)
    a[:4] = 0; a[4] = 0; a[4, 10 + 29:10 + 37] = line; a[5] = 0; a[5, 10 + 27:10 + 39] = line; a[5, 10 + 29:10 + 37] = skin   # his chin is the top of him, and is finished off
    ys = np.nonzero(a[..., 3])[0]; card(Image.fromarray(a[ys.min():])).save(D + 'x1.png')
    b = np.array(p[3]); b = np.delete(b, range(180, 192, 2), 0); card(p[1]).save(D + 'x2.png'); card(p[2]).save(D + 'x3.png'); card(Image.fromarray(b)).save(D + 'x4.png')
    q = apart(Image.open(A + 'lc_after.png'))
    for n, im in zip(('stoop', 'crawl'), q): c = Image.new('RGBA', (192, 256)); c.paste(im, ((192 - im.width) // 2, FOOT - im.height)); c.save(D + n + '.png')
def move(name, first, last, n, seed, words, who):
    if os.path.exists(D + name + '_0.png'): return print(name, 'is here already')
    b = {'first_frame': pl.b64img(D + first + '.png'), 'description': words, 'frame_count': int(n), 'seed': int(seed), 'no_background': True, 'subject_description': who, 'view': 'side', 'direction': 'south'}
    if last: b['last_frame'] = pl.b64img(D + last + '.png')
    r = pl.run('/animate-pixminimax', b); print(name, r.get('status'), json.dumps(r.get('usage')), len(pl.save_images(r, D + name)) or json.dumps(r)[:500])
STEP = 'walks straight towards the viewer at an even pace, on the spot, one leg and then the other, two full steps, the head, face and hands keep the same place, the size does not change, a seamless loop'
def walk(i, seed, words='', who='a person of 1811 in evening dress, seen from the front, full length'): move('w_' + i, i, i, 8, seed, words or STEP, who)
PEOPLE = 'jane sirw mary collins harr lydia denny long kitty char mrb mrsb'.split()
def pack():
    """four sheets of people (a row to a walk), the inside of the coach and its door, the three places, the one who got in, and the thing for the drawer"""
    fr = lambda i, n: [np.array(Image.open(D + '%s_%d.png' % (i, k)).convert('RGBA')) for k in range(n)]
    ROWS = [[('w_' + p, 8) for p in PEOPLE[:6]], [('w_' + p, 8) for p in PEOPLE[6:]], [q for g in '1234' for q in (('w_g' + g, 8), ('w_x' + g, 8))], [('t_g' + g, 13) for g in '1234']]
    def tidy(a):     # only what is joined to them; whole pixels
        a = a.copy(); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; lab, n = nd.label(a[..., 3] > 0, np.ones((3, 3))); size = nd.sum(a[..., 3] > 0, lab, range(1, n + 1))
        for i in range(n):
            if size[i] < 12: a[lab == i + 1] = 0
        return a
    def put(im, name, n=128):
        q = im.convert('RGBA'); al = q.getchannel('A'); p = q.convert('RGB').quantize(n - 1, method=Image.MEDIANCUT, dither=Image.NONE); a = np.array(p) + 1; a[np.array(al) == 0] = 0; o = Image.fromarray(a.astype(np.uint8), 'P'); o.putpalette([0, 0, 0] + p.getpalette()[:3 * (n - 1)]); o.save(G + name + '.png', transparency=0, optimize=True); print(name, im.size, os.path.getsize(G + name + '.png'))
    for s, rows in enumerate(ROWS):
        F = [[tidy(a) for a in fr(*r)] for r in rows]; F = [breeches.walk(L) if r[0] in breeches.WHO else L for r, L in zip(rows, F)];
        for r, L in zip(rows, F): # the ladies are not all of one height, nor as tall as the gentlemen: some rows are left out of the skirt, where the folds run straight down
            cut = dict(w_mary=9, w_kitty=13, w_long=16, w_mrsb=11, w_char=5, w_jane=8, w_lydia=5).get(r[0], 0)
            if cut: L[:] = [np.vstack([np.zeros((cut,) + a.shape[1:], a.dtype), np.delete(a, np.linspace(182, 228, cut).round().astype(int), 0)]) for a in L]
        CW, CH = 120, 256; S = np.zeros((CH * len(F), CW * max(map(len, F)), 4), np.uint8)
        for r, L in enumerate(F):
            for k, a in enumerate(L):
                xs = np.nonzero(a[..., 3])[1]; assert xs.min() >= 4 and xs.max() < 124, (rows[r], k, xs.min(), xs.max()); S[r * CH:(r + 1) * CH, k * CW:(k + 1) * CW] = a[:, 4:124]
        put(Image.fromarray(S), 'cg_people%d' % s)
    S = np.zeros((512, 192 * 8, 4), np.uint8)
    for r, n in enumerate(('stoop', 'crawl')):
        for k, a in enumerate(fr('w_' + n, 8)): S[r * 256:(r + 1) * 256, k * 192:(k + 1) * 192] = tidy(a)
    put(Image.fromarray(S), 'cg_after')
    green = lambda a: (a[..., 1].astype(int) - np.maximum(a[..., 0], a[..., 2]) > 60)
    soft = lambda a, m: m | (nd.binary_dilation(m, iterations=2) & (a[..., 1].astype(int) - np.maximum(a[..., 0], a[..., 2]) > 14))   # and what of it has run into the edge
    f, d = (np.array(Image.open(A + n + '.png').convert('RGBA')) for n in ('lc_frame', 'lc_shut_0')); hole = soft(f, green(f)); f[hole] = 0; door = d.copy(); door[~nd.binary_dilation(hole, iterations=2)] = 0; door[soft(d, green(d))] = 0
    ys, xs = np.nonzero(hole); print('opening', xs.min(), ys.min(), xs.max(), ys.max()); wy, wx = np.nonzero(green(d)); print('window', wx.min(), wy.min(), wx.max(), wy.max())
    put(Image.fromarray(np.concatenate([f, door], 1)), 'cg_coach', 200)
    for n in ('steps', 'avenue', 'lane', 'sat'): Image.open(A + 'lc_' + n + '.png').convert('RGB').quantize(200, method=Image.MEDIANCUT, dither=Image.NONE).save(G + 'cg_' + n + '.png', optimize=True); print(n, os.path.getsize(G + 'cg_' + n + '.png'))
    Image.open(A + 'k_dance_3.png').convert('RGBA').save(G + 'k_carriage.png', optimize=True)
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'cut': cut()
    elif c == 'wrong': wrong()
    elif c == 'pack': pack()
    elif c == 'walk': walk(*sys.argv[2:])
    elif c == 'turn': move('t_' + sys.argv[2], *sys.argv[3:7], sys.argv[7], 'a person of 1811 in evening dress, seen from the front, full length')
