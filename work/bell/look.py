from PIL import Image
from pathlib import Path
import subprocess as sp,json,base64
w=Path('work/bell');g=Path('outputs/STILLWORLD-First-Light')
d=json.loads((g/'cinema/voices.js').read_text().split('=',1)[1].strip().rstrip(';'))
for k,v in d.items():(w/(k+'.mp3')).write_bytes(base64.b64decode(v))
for k in ['ridge','wire','tide']:
 print(k,sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(w/(k+'.mp3'))]).decode())
s=Image.new('RGB',(1000,560))
for i,x in enumerate([0,22,34,38,40,42,46,48,49,55,65,71,79,85,110,122]):
 s.paste(Image.open(w/'contact'/f'{x:03d}.jpg').resize((250,140)),(i%4*250,i//4*140))
s.save(w/'frames.jpg',quality=94)
