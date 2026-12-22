# Compare clean browser screenshots without modifying the captures.
from pathlib import Path
import numpy as np
from PIL import Image
import json, sys
root = Path(__file__).resolve().parent/'output'/'playwright'
ref = root/'reference'/'stills'
new = root/sys.argv[1]/'stills'
result={}
for f in sorted(new.glob('*.jpg')):
    if not (ref/f.name).exists():
        continue
    a, b = (Image.open(p).convert('L') for p in (ref/f.name, f))
    assert a.size==b.size, (a.size,b.size)
    diffs={}
    for size in (a.size,(320,180),(96,54)):
        x,y = (np.array(im.resize(size,Image.Resampling.BOX),dtype=np.float32) for im in (a,b))
        d=np.abs(x-y)
        diffs[size[0]]={'mae':round(float(d.mean()),2), 'p99':int(np.percentile(d,99)), 'highErrorPercent':round(float((d>65).mean())*100,3)}
    print(f.stem, *[v['mae'] for v in diffs.values()])
    result[f.stem]=diffs
(new.parent/'quality.json').write_text(json.dumps(result,indent=2)+'\n')
