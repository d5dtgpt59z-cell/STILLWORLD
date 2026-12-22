from PIL import Image
import json
from pathlib import Path
p=Path('final')
combo=Image.new('RGB',(4*360,4*224))
for i in range(1,17):
 m=json.loads((p/(str(i)+'.json')).read_text())
 x,y=m['nodes']['exit'];x=max(180,min(x,1536-180));y=max(112,min(y-15,1024-112))
 pic=Image.open(p/('img%d.png'%i)).crop((x-180,y-112,x+180,y+112))
 combo.paste(pic,((i-1)%4*360,(i-1)//4*224))
combo.save(p/'exits.jpg',quality=92)
