"""The company: every guest drawn as one set (same maker, same size), turned eight ways and walking.
   python3 tools/cast.py make id...   draws and turns them      python3 tools/cast.py walk id...   makes them walk
   Kept in assets/raw/cast/<id>/ ; tools/make_cast.py makes the sheets."""
import sys, os, json, base64, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__)); import pl
D = 'assets/raw/cast/'; M = json.load(open('assets/cast_manifest.json'))
def fetch(u, p):
    if u.startswith('data:'): b = base64.b64decode(u.split(',', 1)[1])
    else: b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'}), timeout=60).read()
    open(p, 'wb').write(b)
def make(i):
    c = M['cast'][i]; os.makedirs(D + i, exist_ok=True); f = D + i + '/id.json'
    if not os.path.exists(f):
        r = pl.req('POST', '/create-character-v3', {'description': M['prefix'] + ' ' + c['d'] + '; ' + M['men' if c.get('m') else 'women'], 'name': 'guest ' + i, 'image_size': {'width': M['size'], 'height': M['size']}, 'view': 'low top-down', 'seed': c.get('seed', 5), 'detail': 'high detail', 'outline': 'selective outline'})
        json.dump(r, open(f, 'w'))
    r = json.load(open(f)); j = r.get('background_job_id') or r.get('job_id'); 
    if j: j = pl.wait(j); 
    g = pl.req('GET', '/characters/' + r['character_id']); json.dump(g, open(D + i + '/char.json', 'w'))
    for k, u in (g.get('rotation_urls') or {}).items():
        if u: fetch(u, f'{D}{i}/r_{k}.png')
    return i, list((g.get('rotation_urls') or {}).keys()) or str(g)[:600]
def walk(i, clip='walking', dirs=('south', 'east', 'north')):
    r = json.load(open(D + i + '/id.json')); a = pl.req('POST', '/animate-character', {'character_id': r['character_id'], 'template_animation_id': clip, 'directions': list(dirs), 'animation_name': clip})
    json.dump(a, open(f'{D}{i}/{clip}.json', 'w')); js = a.get('background_job_ids') or [a.get('background_job_id')]
    for n, j in enumerate(js):
        o = pl.wait(j); 
        ps = pl.save_images(o, f'{D}{i}/{clip}_{dirs[n]}')
        if not ps: json.dump(o, open(f'{D}{i}/{clip}_{dirs[n]}.json', 'w'))
    return i, clip, len(js), str(a)[:300]
if __name__ == '__main__':
    fn = {'make': make, 'walk': walk}[sys.argv[1]]
    def safe(i):
        try: return fn(i)
        except BaseException as e: return i, 'ERR', str(e)[:500]
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(safe, sys.argv[2:] or M['cast']): print(r, flush=True)
