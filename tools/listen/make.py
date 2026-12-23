#!/usr/bin/env python3
"""The listening page: every recorded line, in story order, to be heard and marked. Output: dist/listen/"""
import json, os, re, shutil
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); G = R + '/game/'; O = R + '/dist/listen/'
t = open(G + 'js/data.js').read(); D = json.JSONDecoder().raw_decode(t[t.index('window.DATA=') + 12:])[0]
S = D['script']; js = ''.join(open(f'{G}js/games/{f}').read() for f in os.listdir(G + 'js/games'))
NAMES = {k: v['name'] for k, v in S['voices'].items()} | {'JANE': 'Jane', 'LYDIA': 'Lydia', 'LONG': 'Mrs. Long', 'VOICE': 'A voice', 'AUNT': 'The person in the corner', 'F1': 'A guest', 'F2': 'A guest', 'M1': 'A guest', 'M2': 'A guest', 'M3': 'A guest'}
CH = ['Three Little Strokes', 'Tolerable', 'The North Parlour', 'The Lower Meadows', 'The Patron\u2019s Place', 'At This Distance', 'The Northern Reel', 'The Disposal of the Key', 'Thirteen Minutes', 'A Lamp for Miss de Bourgh']
ROM = 'I II III IV V VI VII VIII IX X'.split()
# which game a line belongs to: by the first part of its name
GAME = {'Tea or Coffee': (1, 'teacoffee mrsb mrb kitty jane'), 'Yes, Mama': (1, 'ym'), 'Matchmaking': (2, 'mm'), 'Elizabeth\u2019s Account': (2, 'tab'), 'The Lower Meadows': (4, 'missbennet ditch sorry run'), 'Original Readings': (5, 'mary or'),
        'The Needle': (6, 'nd'), 'The Northern Reel': (7, 'rl'), 'Sitting Up': (8, 'st'), 'The Person in the Corner': (9, 'gr'), 'A Lamp for Miss de Bourgh': (10, 'lm'),
        'Where Is Everybody?': (11, 'gos'), 'Lady Lucas Deals': (11, 'll'), 'A Little Soup, a Little Fish': (11, 'soup so lc'), 'The Master of Ceremonies': (11, 'door')}
OF = {p: n for n, (_, ps) in GAME.items() for p in ps.split()}
UNUSED = {k for k in S['game_lines'] if re.match(r'g_(sirw\d|long\d|lydia_toast|collins_coming)', k)}
FLAGS = {'c1a_04': 'He says \u201cI hope you may get into it.\u201d The book, and the words on the screen, have \u201che\u201d.'}
sec = [{'id': str(i + 1), 'name': f'{ROM[i]}. {c}', 'parts': []} for i, c in enumerate(CH)] + [{'id': 'bonus', 'name': 'Bonus games', 'parts': []}, {'id': 'spare', 'name': 'Not used in the game', 'parts': []}]
DOOR = {b: a for a, b in re.findall(r"\n\s*'([^'\n]+)': \[[^\n]*?'(g_door_\w+)'", js)}
packs = set(); n = 0
def line(i, who, text):
    global n; n += 1; p, off, ln = D['pack'][f'assets/vo/{i}.mp3']; packs.add(p)
    return {k: v for k, v in dict(id=i, w=who, n=DOOR.get(i) or NAMES.get(who, 'A guest'), t=text, p=p, o=off, l=ln, d=round(D['vo'][i]['d'], 1), f=FLAGS.get(i), pic=who if os.path.exists(f'{G}assets/port/{who}.png') else None).items() if v is not None}
order = re.findall(r"cut: '(\w+)'", open(G + 'js/flow.js').read())
for c in order:
    k = int(re.match(r'c(\d+)', c).group(1)); ls = [line(l[0], l[1], l[2]) for p in S['cuts'][c] for l in p['lines']]
    P = sec[k - 1]['parts']
    if P and P[-1]['name'] == 'The story': P[-1]['lines'] += ls
    else: P.append({'name': 'The story', 'lines': ls})
for name, (k, ps) in GAME.items():
    ls = [line(i, v[0], v[1]) for i, v in S['game_lines'].items() if i not in UNUSED and OF.get(i.split('_')[1]) == name]
    sec[k - 1]['parts'].append({'name': 'Game: ' + name, 'lines': ls})
sec[-1]['parts'].append({'name': 'Recorded earlier, for scenes that have since changed', 'lines': [line(i, *S['game_lines'][i][:2]) for i in S['game_lines'] if i in UNUSED]})
got = [l['id'] for s in sec for p in s['parts'] for l in p['lines']]; assert sorted(got) == sorted(D['vo']), set(D['vo']) ^ set(got)
shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'voice'); os.makedirs(O + 'face')
for p in packs: shutil.copy(f'{G}assets/pack/{p}.mp3', O + 'voice/')
for f in os.listdir(G + 'assets/port'): im = Image.open(f'{G}assets/port/{f}').convert('RGBA'); im.crop((0, 0, im.height, im.height)).save(O + 'face/' + f)
for f in ('fell', 'fell-italic', 'fell-sc'): shutil.copy(f'{G}assets/fonts/{f}.woff2', O)
im = Image.open(G + 'assets/img/longbourn_drawing.png').convert('RGB').crop((0, 118, 216, 218)); im.resize((1296, 600), Image.NEAREST).save(O + 'room.png', optimize=True)
open(O + 'lines.json', 'w').write('[\n' + ',\n'.join(json.dumps(s, ensure_ascii=False) for s in sec) + '\n]\n'); shutil.copy(os.path.dirname(os.path.abspath(__file__)) + '/index.html', O)
print(n, 'lines,', len(packs), 'packs,', sum(len(f) for _, _, f in os.walk(O)), 'files;', [(s['name'], sum(len(p['lines']) for p in s['parts'])) for s in sec])
