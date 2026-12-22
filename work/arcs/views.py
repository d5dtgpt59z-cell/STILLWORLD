from PIL import Image,ImageDraw
from pathlib import Path
import sys,re
files=[f for f in sorted(Path('qa/screens').glob('*.jpg')) if re.search(sys.argv[1],f.stem)][:12]
im=Image.new('RGB',(960,210*((len(files)+2)//3)),'#202020');d=ImageDraw.Draw(im)
for i,f in enumerate(files):
 x=i%3*320;y=i//3*210
 a=Image.open(f);a.thumbnail((320,184));im.paste(a,(x,y));d.text((x,y+185),f.stem,'white')
im.save('qa/contact.jpg',quality=92)
