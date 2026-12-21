import sys,json,time,os,subprocess; sys.path.insert(0,'tools'); import pl
OUT='assets/raw/art/walker'; os.makedirs(OUT,exist_ok=True)
r=pl.req("POST","/create-character-v3",{"description":"a young Regency lady in a pale cream high-waisted gown with a short dark green spencer jacket, dark hair pinned up, holding her skirt a little above the mud, walking","image_size":{"width":48,"height":48},"view":"high top-down","no_background":True})
print(json.dumps(r)[:400],flush=True)
cid=r.get("character_id"); jid=r.get("background_job_id")
if jid: j=pl.wait(jid); print('create',j.get('status'),flush=True); cid=cid or (j.get('last_response') or {}).get('character_id')
a=pl.req("POST","/characters/animations",{"character_id":cid,"action_description":"walking forward steadily, skirt swaying","mode":"v3","frame_count":6,"directions":["north"]})
print(json.dumps(a)[:400],flush=True)
for jid in (a.get("background_job_ids") or [a.get("background_job_id")]):
  if jid: print('anim',pl.wait(jid).get('status'),flush=True)
c=pl.req("GET",f"/characters/{cid}")
json.dump(c,open(OUT+'/char.json','w'))
def urls(o,acc):
  if isinstance(o,dict):
    for v in o.values(): urls(v,acc)
  elif isinstance(o,list):
    for v in o: urls(v,acc)
  elif isinstance(o,str) and o.startswith('http') and '.png' in o: acc.append(o)
  return acc
for i,u in enumerate(urls(c,[])):
  subprocess.run(["curl","-sfL","-o",f"{OUT}/{i:02d}.png",u])
print('done',cid)
