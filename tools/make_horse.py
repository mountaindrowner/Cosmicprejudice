"""The post-horses of Chapter XVI. python3 tools/make_horse.py new NAME W H SEED "words" | edit NAME SRC SEED "words" | move NAME FIRST LAST|- FRAMES SEED "words" ; every answer is kept, and nothing is asked for twice."""
import sys, os, json; sys.path.insert(0, os.path.dirname(__file__)); import pl
D = 'assets/raw/horse/'
def got(name, r): print(name, r.get('status'), json.dumps(r.get('usage')), len(pl.save_images(r, D + name)) or json.dumps(r)[:500], flush=True)
def here(name): return any(f == name + '.png' or f.startswith(name + '_') for f in os.listdir(D)) and not print(name, 'is here already')
def new(name, w, h, seed, words): here(name) or got(name, pl.run('/create-image-pixen', {'description': words, 'image_size': {'width': int(w), 'height': int(h)}, 'seed': int(seed), 'no_background': True, 'background_removal_task': 'remove_complex_background', 'view': 'side', 'direction': 'east', 'outline': 'single color black outline', 'detail': 'highly detailed'}))
def edit(name, src, seed, words): here(name) or got(name, pl.run('/edit-image-pixen', {'image': pl.b64img(D + src + '.png'), 'description': words, 'seed': int(seed), 'no_background': True}))
def move(name, a, b, n, seed, words):
    body = {'first_frame': pl.b64img(D + a + '.png'), 'description': words, 'frame_count': int(n), 'seed': int(seed), 'no_background': True, 'subject_description': 'a bay coach-horse in black harness with a small post-boy in a yellow jacket riding on its back', 'view': 'side', 'direction': 'east'}
    if b != '-': body['last_frame'] = pl.b64img(D + b + '.png')
    here(name) or got(name, pl.run('/animate-pixminimax', body))
def boil(k, seed=2):
    w = "the surface of the puddle seethes like water in a pan: dozens of tiny pale grey bubbles the colour of the puddle crowd together and burst all over it, the water shivers and froths white along its edge, little drops spit up a few inches. No large bubbles, no balloons, no clouds. Everything outside the puddle stays perfectly still"
    here('seethe' + k) or got('seethe' + k, pl.run('/animate-pixminimax', {'first_frame': pl.b64img('assets/raw/wet' + k + '.png'), 'description': w, 'frame_count': 12, 'seed': int(seed), 'no_background': False, 'subject_description': 'a shallow grey-blue puddle of rain water between the cobblestones of an inn yard', 'view': 'side'}))
if __name__ == '__main__': {'new': new, 'edit': edit, 'move': move, 'boil': boil}[sys.argv[1]](*sys.argv[2:])
