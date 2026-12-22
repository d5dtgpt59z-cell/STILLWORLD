import sys
from PIL import Image
from pathlib import Path
imgs=[Path('menu/'+n+'.png') for n in ['pause','settings','test-controls','party','test-gear','lineup','test-shop','test-gearlist','quests','test-guide']]+[Path('packet.png'),Path('grove.png')]
w=430;h=242
a=Image.new('RGB',(3*w,((len(imgs)+2)//3)*h))
for i,f in enumerate(imgs):
 x=i%3*w;y=i//3*h
 b=Image.open(f);b.thumbnail((w-2,h-2));a.paste(b,(x,y))
a.save('sheet.jpg',quality=95)
