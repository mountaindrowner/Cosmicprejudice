"""Keep finished recordings and put their words in the script.  keep_lines.py <status.json> <map.json: {phrase:[id,speaker]}>"""
import json,subprocess,re,sys
d=json.load(open(sys.argv[1])); key=json.load(open(sys.argv[2])); S=json.load(open('design/script.json'))
for m in d['media']:
    p=m['prompt']; k=[v for x,v in key.items() if x in p]; assert len(k)==1,(p,k); i,who=k[0]
    text=re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]','',p)).strip(); ws=[]; tag=False
    for w in m['words']:
        if w['text'].startswith('['): tag=True
        if not tag: ws.append([w['text'],w['start'],w['end']])
        if w['text'].endswith(']'): tag=False
    subprocess.run(['curl','-sfL','-m','60','-o',f'assets/raw/vo/{i}.mp3',m['url']],check=True)
    json.dump({'id':i,'dur':max(m['duration_secs'],ws[-1][2]),'words':ws},open(f'assets/raw/vo/{i}.json','w')); S['game_lines'][i]=[who,text,p]; print(i,text)
json.dump(S,open('design/script.json','w'),ensure_ascii=False,indent=1)
