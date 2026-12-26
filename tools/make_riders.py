"""The outlines of Mr. Bingley and Mr. Darcy on their horses, for the picture in which they ride up (LIVE.i_riders in game/js/live.js): only they are to rise and fall, and not the street.
   python3 tools/make_riders.py [picture to look at.png]   prints, for each, the top row and the rows."""
import numpy as np, sys
from PIL import Image, ImageDraw
from collections import deque
im=Image.open('game/assets/img/i_riders.png').convert('RGB'); a=np.array(im).astype(int); lum=a@np.array([.299,.587,.114]); H,W=lum.shape
# a loose line round each of them (a few dots outside the ink); what can be reached from it without crossing ink is street
R={'bingley':[(69,108),(87,108),(91,122),(89,130),(88,140),(101,146),(103,166),(100,190),(110,206),(111,254),(98,254),(58,254),(52,252),(33,252),(33,240),(42,236),(42,212),(45,206),(45,180),(47,165),(47,154),(49,154),(56,160),(58,142),(68,138),(65,133),(65,123),(69,121)],
   'darcy':[(138,103),(159,103),(162,120),(158,136),(169,147),(171,156),(174,165),(174,174),(170,184),(182,214),(183,236),(189,246),(189,254),(133,254),(113,254),(113,214),(118,212),(127,184),(122,170),(126,144),(136,141),(137,134),(139,128),(135,120)]}
IN={'bingley':[[(71,110),(84,110),(85,121),(88,123),(86,130),(84,139),(80,141),(78,157),(67,152),(69,143),(70,135),(67,129),(68,124),(72,121)],[(46,206),(49,208),(49,214),(45,213)]],'darcy':[[(169,194),(180,213),(173,214),(168,205)],[(141,135),(145,145),(138,146)]]}
DARK=52; vis=im.convert('RGB').copy(); px=vis.load(); out={}
for n,p in R.items():
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).polygon(p,fill=1); m=np.array(m)>0
    seen=~m; q=deque()
    ys,xs=np.nonzero(m)
    for y,x in zip(ys,xs):
        if lum[y,x]>DARK and y<253 and any(not m[y+dy,x+dx] for dy,dx in((0,1),(0,-1),(1,0),(-1,0))) and not(y>=253): q.append((y,x)); seen[y,x]=1
    while q:
        y,x=q.popleft()
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            Y,X=y+dy,x+dx
            if m[Y,X] and not seen[Y,X] and lum[Y,X]>DARK: seen[Y,X]=1; q.append((Y,X))
    f=Image.new('L',(W,H)); [ImageDraw.Draw(f).polygon(g,fill=1) for g in IN[n]]; k=(m&~seen)|(np.array(f)>0); k[254:]=False; rows=[]
    # nothing by itself, and no whisker of the wall behind
    for _ in range(3):
        c=sum(np.roll(k,(dy,dx),(0,1)).astype(int) for dy in(-1,0,1) for dx in(-1,0,1)); k&=c>=5
    ink=np.zeros_like(k); ink[1:-1,1:-1]=k[:-2,1:-1]|k[2:,1:-1]|k[1:-1,:-2]|k[1:-1,2:]; k|=ink&(lum<22)&m; k[254:]=False
    low=np.roll(k,1,0); low[253:]=False; k|=low   # where the soles of the boots come down to
    for y in range(H):
        xs=np.nonzero(k[y])[0]
        if len(xs)==0: continue
        cuts=np.nonzero(np.diff(xs)>1)[0]; st=[xs[0]]+[xs[c+1] for c in cuts]; en=[xs[c] for c in cuts]+[xs[-1]]
        # join small gaps inside
        rows.append((y,[(int(s),int(e)) for s,e in zip(st,en) if e-s>=1]))
        for x in xs: px[int(x),y]=tuple(int(v*.4+c*.6) for v,c in zip(a[y,x],(255,0,200)))
    out[n]=rows
import json
B='0123456789abcdefghijklmnopqrstuvwxyz'; b=lambda n:B[n//36]+B[n%36]
enc={n:[r[0][0],','.join(''.join(b(s)+b(e) for s,e in q) for _,q in r)] for n,r in out.items()}
assert all([y for y,_ in r]==list(range(r[0][0],r[0][0]+len(r))) for r in out.values())
print(json.dumps(enc))
if len(sys.argv)>1: vis.crop((20,95,200,270)).resize((180*6,175*6),0).save(sys.argv[1])
