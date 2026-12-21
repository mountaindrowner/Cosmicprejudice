import sys,json,time,os,base64,concurrent.futures as cf
sys.path.insert(0,'tools'); import pl
picks=json.load(open('assets/picks.json'))
def one(ch):
  if os.path.exists(f'assets/raw/art/v_{ch}_rest.png'): return ch,'skip'
  src=f'assets/raw/art/p_{ch}_{picks["p_"+ch]}.png'
  r=pl.req("POST","/vocal-animation",{"portrait":pl.b64img(src),"mood":"neutral","viseme_count":5,"no_background":True,"engine":"pixminimax"})
  jid=r.get("background_job_id") or r.get("job_id")
  for i in range(100):
    time.sleep(8); s=pl.req("GET",f"/vocal-animation/{jid}")
    if s.get("status") in ("completed","failed"): break
  for k,v in (s.get("visemes") or {}).items():
    open(f'assets/raw/art/v_{ch}_{k}.png','wb').write(base64.b64decode(v['base64']))
  return ch,s.get('status')
chs=[k[2:] for k in picks if k!='p_ELIZ']
with cf.ThreadPoolExecutor(7) as ex:
  for r in ex.map(one,chs): print(*r,flush=True)
