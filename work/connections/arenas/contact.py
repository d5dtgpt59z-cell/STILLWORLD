from PIL import Image,ImageDraw
from pathlib import Path
a=Image.new('RGB',(1200,4*174));t=ImageDraw.Draw(a)
imgs=sorted(Path('.').glob('*.png'))
for i,f in enumerate(imgs):
 x=i%4*300;y=i//4*174
 b=Image.open(f);b.thumbnail((300,165));a.paste(b,(x,y));t.text((x,y+159),f.stem,'#fff')
a.save('grid.jpg',quality=95)
