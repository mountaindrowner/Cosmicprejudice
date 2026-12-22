"""Mr. Darcy takes his hands from the glass: the drawings between sx_darcy_b and sx_darcy_c.  python3 tools/gen_darcy_free.py [seed ...]"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__)); import pl
A = 'assets/raw/art/'
for s in map(int, sys.argv[1:] or ['3']):
    r = pl.run('/animate-with-text-v3', {'first_frame': pl.b64img(A + 'sx_darcy_b.png'), 'last_frame': pl.b64img(A + 'sx_darcy_c.png'), 'frame_count': 8, 'seed': s, 'no_background': True,
        'action': 'the gentleman slowly lifts his far hand and then his near hand away from the invisible glass, draws them back toward his chest, turns the palms up and lowers his head to look at them; his body stays in place'})
    print(s, pl.save_images(r, A + f'sx_dfree_{s}'), str(r)[:200] if r.get('status') != 'completed' else '')
