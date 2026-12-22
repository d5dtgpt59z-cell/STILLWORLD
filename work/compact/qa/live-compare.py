import numpy as np, json, sys
from PIL import Image
from pathlib import Path
root=Path(__file__).resolve().parent/'output'/'playwright'
ref=root/'reference/live'
new=root/sys.argv[1]/'live'
load=lambda p:json.loads((p/'report.json').read_text())
x,y=load(ref),load(new)
assert x['passed'] and y['passed']
report={'sha256':y['sha256'],'previous':x['sha256'],'readyMs':y['readyMs'],'previousReadyMs':x['readyMs'],'samples':[]}
for a,b in zip(x['chapters'],y['chapters']):
 n=a['n']
 assert all(a.get(k)==b.get(k) for k in ['n','stage','room','mode'])
 v1,v2=[np.array(Image.open(t/f"{n:02}.jpg").convert('L').resize((160,90),Image.Resampling.BOX),dtype=float) for t in (ref,new)]
 row={'n':n,'stage':b['stage'],'room':b['room'],'mae':round(np.abs(v1-v2).mean(),2),'corr':round(float(np.corrcoef(v1.ravel(),v2.ravel())[0,1]),4)}
 print(row)
 report['samples'].append(row)
(new/'comparison.json').write_text(json.dumps(report,indent=2)+'\n')
