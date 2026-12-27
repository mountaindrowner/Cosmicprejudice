#!/usr/bin/env python3
"""The small things for Chapters XXI and XXII: three autumn trees, and her sleeve. One generation each."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pl; from concurrent.futures import ThreadPoolExecutor as X
D = 'assets/raw/art/'
def new(name, w, h, seed, words):
    if os.path.exists(D + name + '.png'): return name, 'have it'
    r = pl.run('/create-image-pixen', {'description': words, 'image_size': {'width': w, 'height': h}, 'seed': seed, 'no_background': True, 'background_removal_task': 'remove_complex_background', 'outline': 'single color black outline', 'detail': 'highly detailed'}); return name, pl.save_images(r, D + name)
T = 'one single whole {} tree in full golden autumn leaf, trunk and roots at the bottom, seen from the side at eye level, late golden light from the left, isolated, nothing cut off, finely detailed pixel art'
A = "one long woman's arm hanging straight DOWN from the top edge to the bottom, in a rich dusty ROSE pink silk eighteenth-century sleeve with long soft folds, wide triple ruffles of white lace at the elbow, then a slender very pale wet bare forearm and an elegant open hand with long fingers pointing down, isolated, finely detailed pixel art, drops of water"
J = [('au_oak', 160, 176, 261, T.format('broad old oak')), ('au_beech', 144, 176, 262, T.format('copper beech')), ('au_birch', 112, 176, 263, T.format('slender silver birch, yellow leaves,')), ('au_arm0', 64, 256, 264, A), ('au_arm1', 64, 256, 265, A), ('au_arm2', 64, 256, 266, A)]
with X(4) as ex:
    for r in ex.map(lambda j: new(*j), J): print(r)
