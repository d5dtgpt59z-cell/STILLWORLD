from PIL import Image,ImageDraw
import json,sys
from pathlib import Path
folder=Path(sys.argv[1]);key=sys.argv[2];ids=list(map(int,sys.argv[3:])) or list(range(1,17));cols=4 if len(ids)>8 else 2;w=388 if cols==4 else 706;h=round(w*.66);combo=Image.new('RGB',(cols*w, ((len(ids)+cols-1)//cols)*(h+20)));draw=ImageDraw.Draw(combo)
for j,i in enumerate(ids):
 meta=json.load(open(folder/(str(i)+'.json')));pic=Image.open(folder/(key+str(i)+'.png'));pic.thumbnail((w,h));x=j%cols*w;y=j//cols*(h+20);combo.paste(pic,(x,y));draw.text((x,y+h),str(i)+' '+meta['name'])
combo.save(folder/(key+'.jpg'),quality=90)
