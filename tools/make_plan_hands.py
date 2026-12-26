"""The hands that hold the plan of the house: whole, from the sleeve to the thumb, and nothing left about them of the letter they were holding.  python3 tools/make_plan_hands.py
   game/assets/img/pl_hand_l.png (cut by tools/make_volume2.py) -> pl_hold.png, the hand and arm, which go behind the sheet; pl_thumb.png, the thumb, which goes before it. The other hand is this one turned about."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
G = 'game/assets/img/'; A = np.asarray(Image.open(G + 'pl_hand_l.png').convert('RGBA')).astype(int).copy(); H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
r, g, b = A[..., 0], A[..., 1], A[..., 2]; on = A[..., 3] > 127; skin = (r > 90) & (r - b > 30) & (r > g + 14); hand = yy < 88
keep = on & (~hand | skin); keep |= on & hand & ndi.binary_fill_holes(np.pad(skin & on, 1))[1:-1, 1:-1]; n, k = ndi.label(keep); keep = n == 1 + int(np.argmax(ndi.sum(keep, n, range(1, k + 1)))); keep |= on & (yy >= 86)   # the skin and what it goes round; the outline is put on afresh
keep = ndi.binary_opening(keep, np.ones((2, 2))) | keep & (yy >= 86); A[~keep] = 0; A[keep, 3] = 255; big = np.zeros((H, W + 6, 4), int); big[:, 3:-3] = A; on = big[..., 3] > 0
line = ndi.binary_dilation(on) & ~on; line[-1] &= False; big[line] = (18, 10, 8, 255); im = Image.fromarray(big.astype('uint8'), 'RGBA'); im.save(G + 'pl_hold.png', optimize=True)
m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(60, 0), (90, 0), (90, 74), (62, 74), (60, 56)], fill=255); t = big.copy(); t[np.array(m) == 0] = 0; T = Image.fromarray(t.astype('uint8'), 'RGBA'); T.save(G + 'pl_thumb.png', optimize=True); print(im.size)
