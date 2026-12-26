"""Mr. Gardiner with a rod in his hands, for Chapter XV. python3 tools/make_gard.py edit NAME SRC SEED "words" ; every answer is kept, and nothing is asked for twice."""
import sys, os, json; sys.path.insert(0, os.path.dirname(__file__)); import pl
D = 'assets/raw/gard/'
def edit(name, src, seed, words):
    if os.path.exists(D + name + '.png'): return print(name, 'is here already')
    r = pl.run('/edit-image-pixen', {'image': pl.b64img(D + src + '.png'), 'description': words, 'seed': int(seed), 'no_background': True}); print(name, r.get('status'), json.dumps(r.get('usage')), pl.save_images(r, D + name) or json.dumps(r)[:400])
def move(name, a, b, n, seed, words):
    if os.path.exists(D + name + '_0.png'): return print(name, 'is here already')
    r = pl.run('/animate-pixminimax', {'first_frame': pl.b64img(D + a + '.png'), 'last_frame': pl.b64img(D + b + '.png'), 'description': words, 'frame_count': int(n), 'seed': int(seed), 'no_background': True, 'subject_description': 'a stout gentleman of 1810 in a brown tailcoat with a fishing rod in both hands, seen from behind', 'view': 'low top-down', 'direction': 'north-east', 'initial_pose': 'standing with his back to us, both hands on the handle of the rod'}); print(name, r.get('status'), json.dumps(r.get('usage')), len(pl.save_images(r, D + name)) or json.dumps(r)[:500])
# the frames the game uses, in the order of the sheet
ORDER = [f'idle_{i}' for i in range(8)] + ['wind_2', 'wind_3', 'back', 'throw_1', 'throw_3', 'fwd', 'settle_2', 'settle_3', 'brace_1', 'brace_2', 'brace_3'] + [f'fight_{i}' for i in range(12)] + ['raise_4', 'raise_5', 'raise_6', 'raise_7', 'lift', 'lower_1', 'lower_2']
def clean(name):
    """The man and the rod, without the odd bits of line and the fish that were drawn in with them. Also: where the tip of the rod is."""
    import numpy as np; from PIL import Image; from scipy import ndimage as nd
    a = np.array(Image.open(D + name + '.png').convert('RGBA')); al = a[..., 3] > 100; a[~al] = 0; r, g, b = [a[..., i].astype(int) for i in range(3)]
    body = nd.binary_dilation(nd.binary_opening(al, np.ones((5, 5))), iterations=2); lab, n = nd.label(body); 
    if n > 1: size = nd.sum(body, lab, range(1, n + 1)); body = lab == 1 + int(np.argmax(size))
    light = al & (r + g + b > 330) & ~body; keep = al & ~light
    lab, n = nd.label(keep, np.ones((3, 3))); main = lab[keep & body]; main = np.bincount(main[main > 0]).argmax()
    for q in range(1, n + 1):
        ys, xs = np.nonzero(lab == q)
        if q != main and (ys.max() > 66 or len(ys) < 3 or xs.max() < 16 and len(ys) < 30): keep[lab == q] = False
    a[~keep] = 0; ys, xs = np.nonzero(keep & (np.arange(128)[:, None] < 92)); d = np.hypot(xs - 50, ys - 78); m = d.argmax(); return Image.fromarray(a), (int(xs[m]), int(ys[m]))
def sheet():
    from PIL import Image
    S = Image.new('RGBA', (128 * 8, 128 * -(-len(ORDER) // 8))); tips = {}
    for i, n in enumerate(ORDER): im, tips[n] = clean(n); S.paste(im, (i % 8 * 128, i // 8 * 128))
    S.save('assets/raw/gard/sheet.png'); S.quantize(200, method=Image.Quantize.FASTOCTREE, dither=0).save('game/assets/img/fi_rod.png', optimize=True); print(len(ORDER), S.size, json.dumps([list(tips[n]) for n in ORDER]).replace(' ', ''))
if __name__ == '__main__': {'sheet': sheet, 'edit': edit, 'move': move}[sys.argv[1]](*sys.argv[2:])
