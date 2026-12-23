"""Whoever is still missing a way of walking gets it, two at a time.  python3 tools/cast_fill.py"""
import sys, os, time, json; sys.path.insert(0, 'tools'); import cast, pl
from concurrent.futures import ThreadPoolExecutor
todo = [(i, d) for i in cast.M['cast'] for d in ('south', 'east', 'north') if not os.path.exists(f'{cast.D}{i}/walking_{d}_5.png')]
def go(j):
    for k in range(12):
        try: cast.walk(j[0], 'walking', (j[1],)); return j, os.path.exists(f'{cast.D}{j[0]}/walking_{j[1]}_5.png')
        except BaseException as e:
            if '429' not in str(e): return j, str(e)[:200]
            time.sleep(12 + 5 * k)
    return j, 'gave up'
print(len(todo), flush=True)
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(go, todo): print(r, flush=True)
