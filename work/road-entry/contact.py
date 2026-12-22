import subprocess as p
from pathlib import Path
for n in ['coffin','ray','parasol']:
 imgs=[Path(n+'-'+f+'.png') for f in ['alert','t0','t1','t2','t3','t4','t5','start']]
 if all(i.exists() for i in imgs):
  p.run(['ffmpeg','-v','error','-i','pipe:0','-vf','scale=305:-1,tile=4x2','-frames:v','1','-y',n+'-review.png'],input=b''.join(i.read_bytes() for i in imgs),check=True)
