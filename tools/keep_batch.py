"""Keep finished recordings from a saved status answer: keep_batch.py <status.json> <jobs.json> [...]. Each is filed by the words that were asked for; what is kept already is left alone."""
import json, sys, subprocess, os, re
raw = open(sys.argv[1]).read(); d = json.JSONDecoder().raw_decode(raw[raw.index('{'):])[0]
jobs = {j['text']: j['id'] for f in sys.argv[2:] for j in json.load(open(f))}; kept = []; odd = []
for m in d.get('media', []):
    i = jobs.get(m['prompt'])
    if not i: odd.append(m['prompt'][:60]); continue
    p = f'assets/raw/vo/{i}'
    if os.path.exists(p + '.mp3') and os.path.exists(p + '.json'): continue
    ok = subprocess.run(['curl', '-sfL', '-m', '60', '--retry', '3', '-o', p + '.mp3', m['url']]).returncode == 0 and os.path.getsize(p + '.mp3') > 2000
    if not ok: odd.append('download ' + i); os.path.exists(p + '.mp3') and os.remove(p + '.mp3'); continue
    ws = [[w['text'], w['start'], w['end']] for w in m['words'] if w['type'] == 'word']
    json.dump({'id': i, 'dur': max(m['duration_secs'], ws[-1][2]), 'words': ws}, open(p + '.json', 'w'), ensure_ascii=False); kept.append(i)
left = [i for i in jobs.values() if not os.path.exists(f'assets/raw/vo/{i}.json')]
print('kept', len(kept), kept, '| odd', odd, '| counts', d.get('status_counts'), '| failures', d.get('failures'), '| still to come', len(left), left)
