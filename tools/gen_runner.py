"""Elizabeth running, seen from behind: gen_runner.py make SEED | anim CHARACTER_ID name frames 'action'"""
import sys, json, os, subprocess; sys.path.insert(0, 'tools'); import pl
OUT = 'assets/raw/art/runner'; os.makedirs(OUT, exist_ok=True)
def urls(o):
    if isinstance(o, dict): return [u for v in o.values() for u in urls(v)]
    if isinstance(o, list): return [u for v in o for u in urls(v)]
    return [o] if isinstance(o, str) and o.startswith('http') and '.png' in o else []
def dl(u, f): subprocess.run(['curl', '-sfL', '-o', f, u], check=True)
if sys.argv[1] == 'make':
    seed = int(sys.argv[2])
    r = pl.req('POST', '/create-character-v3', {'description': 'a young Regency lady in a long pale cream high-waisted muslin gown to the ankles and a short dark green spencer jacket, very dark brown hair pinned up in a neat bun, no hat, no bonnet, bare head, slim, natural proportions, brown half boots',
        'image_size': {'width': 96, 'height': 96}, 'view': 'low top-down', 'no_background': True, 'seed': seed, 'detail': 'high detail'})
    j = pl.wait(r['background_job_id']); cid = r.get('character_id') or j['last_response']['character_id']
    c = pl.req('GET', f'/characters/{cid}'); json.dump(c, open(f'{OUT}/char_{seed}.json', 'w'))
    for u in urls(c):
        for d in ('/north.png', '/south.png'):
            if d in u: dl(u, f'{OUT}/c{seed}_{d[1:-4]}.png')
    print(seed, cid)
else:
    cid, name, n, act = sys.argv[2:6]
    a = pl.req('POST', '/characters/animations', {'character_id': cid, 'action_description': act, 'animation_name': name, 'mode': 'v3', 'frame_count': int(n), 'directions': ['north'], 'keep_first_frame': False})
    for jid in a.get('background_job_ids') or [a.get('background_job_id')]: print(name, pl.wait(jid)['status'])
    c = pl.req('GET', f'/characters/{cid}'); json.dump(c, open(f'{OUT}/anims_{name}.json', 'w'))
    print(json.dumps(c.get('animations'))[:300])
