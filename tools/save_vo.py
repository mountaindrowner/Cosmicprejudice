"""Keep a recorded line: save_vo.py <id> <url> <duration> '<words json: [[w,s,e],…]>'"""
import json, sys, subprocess
i, url, dur, words = sys.argv[1:5]; p = f'assets/raw/vo/{i}'
subprocess.run(['curl', '-sfL', '-m', '60', '-o', p + '.mp3', url], check=True)
json.dump({'id': i, 'dur': float(dur), 'words': json.loads(words)}, open(p + '.json', 'w')); print(i, 'kept')
