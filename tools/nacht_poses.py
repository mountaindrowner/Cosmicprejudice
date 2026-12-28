"""Nacht: the tall gentleman in three more attitudes (bought: assets/art31_manifest.json, ten generations each), made fit to use.
n_edge_hat (his hat before him), n_edge_bow, n_edge_hand (showing somebody to a chair). All upon the same canvas as each other, 192 x 256, his feet where they are in n_edge:
the middle of him is at x = 96, and he is 256 high when he is upright. The specks of white the edges came with are painted out, and the brim of the hat in the bow is finished by hand"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A, O = os.path.join(R, "assets/raw/art"), os.path.join(R, "game/assets/nacht")
INK, BRIM, LIT, DARK = (12, 10, 10, 255), (44, 38, 33, 255), (70, 58, 48, 255), (9, 7, 10, 255)
def make():
    for n, mid in (("hat", 80), ("bow", 80), ("hand", 92)):
        im = Image.open(os.path.join(A, f"n_edge_{n}_0.png")).convert("RGBA"); c = Image.new("RGBA", (192, 256), (0, 0, 0, 0)); c.paste(im, (96 - mid, -12)); a = np.asarray(c).copy()
        if n == "bow":  # what was wanting of the brim, beyond the edge of the picture it came in: x = 176 here
            c = Image.fromarray(a); d = ImageDraw.Draw(c)
            d.polygon([(175, 137), (179, 141), (183, 146), (185, 151), (184, 155), (180, 156), (175, 154)], fill=BRIM, outline=INK); d.polygon([(175, 139), (178, 142), (181, 147), (181, 150), (178, 150), (175, 148)], fill=DARK); d.line([(175, 151), (179, 153), (183, 152)], fill=LIT); a = np.asarray(c).copy()
        a[..., 3] = np.where(a[..., 3] > 127, 255, 0); s = a[..., 3] > 0; lab, k = nd.label(s, np.ones((3, 3))); big = np.argmax(nd.sum(s, lab, range(1, k + 1))) + 1; a[lab != big] = 0; s = lab == big   # nothing that is not joined on to him
        edge = s & ~nd.binary_erosion(s, iterations=2); white = (a[..., :3].min(2) > 205) & edge; a[white] = INK
        Image.fromarray(a).save(os.path.join(O, f"n_edge_{n}.png"), optimize=True)
def sitter():
    """XVIII. the gentleman in the front parlour, out of qs_who, as he is when he has got up and come to the glass: still with the back of his head to one"""
    P = lambda n: np.asarray(Image.open(os.path.join(R, "game/assets/img", n + ".png")).convert("RGB")).astype(int)
    a, b = P("qs_who"), P("qs_night"); m = np.abs(a - b).sum(2) > 34; m[:124] = m[237:] = False; m[:, :60] = m[:, 156:] = False
    m = nd.binary_closing(m, iterations=2); m = nd.binary_opening(m, iterations=1); lab, k = nd.label(m); m = lab == np.argmax(nd.sum(m, lab, range(1, k + 1))) + 1; m = nd.binary_fill_holes(m)
    im = Image.fromarray(np.dstack([a, m * 255]).astype("uint8")); im = im.crop(im.getbbox()); q = np.asarray(im).copy(); L = q[..., :3].sum(-1)
    for x0, x1 in ((14, 30), (62, 80)): q[78:, x0:x1][(L[78:, x0:x1] > 96)] = (15, 19, 34, 255)      # the chair, where it showed between his arm and his side
    Image.fromarray(q).save(os.path.join(O, "n_sitter.png"), optimize=True)

def landlady():
    """XVI. the landlady with her face grown over: only skin where the eyes and the nose and the mouth were, in her own tones, darker where there was a hollow"""
    from PIL import ImageFilter
    im = Image.open(os.path.join(R, "game/assets/port/HOST.png")).convert("RGBA").crop((0, 0, 128, 128)); a = np.asarray(im).astype(float); r, g, b, al = (a[..., i] for i in range(4)); L = a[..., :3] @ [.3, .59, .11]
    fm = Image.new("L", (128, 128), 0); ImageDraw.Draw(fm).polygon(FACE, fill=1); fm = np.asarray(fm).astype(bool) & (al > 200)
    skin = fm & (r > 150) & (r > b + 25); w = nd.gaussian_filter(skin.astype(float), 5); base = np.stack([nd.gaussian_filter(np.where(skin, a[..., i], 0), 5) / np.maximum(w, 1e-3) for i in range(3)], -1)
    hollow = nd.gaussian_filter(np.where(fm, L, L[skin].mean()), 2.4) - nd.gaussian_filter(np.where(fm, L, L[skin].mean()), 9); v = np.clip(1 + hollow / 150, .84, 1.05); new = base * v[..., None]
    pal = np.unique(a[skin][:, :3].astype(int), axis=0); keep = pal[np.linspace(0, len(pal) - 1, min(len(pal), 60)).astype(int)]; order = keep[np.argsort(keep @ [.3, .59, .11])]; tones = order[np.linspace(len(order) * .2, len(order) - 1, 6).astype(int)]
    lum = new @ [.3, .59, .11]; pick = np.abs(lum[..., None] - (tones @ [.3, .59, .11])[None, None]).argmin(-1); flat = tones[pick]; inner = nd.binary_erosion(fm, iterations=1); a[inner, :3] = flat[inner]
    Image.fromarray(a.astype("uint8")).save(os.path.join(O, "n_landlady.png"), optimize=True)
FACE = [(39, 43), (46, 37), (56, 35), (65, 39), (69, 48), (68, 60), (65, 70), (60, 77), (49, 77), (44, 71), (41, 63), (39, 54)]
if __name__ == "__main__": make(); sitter(); landlady()
