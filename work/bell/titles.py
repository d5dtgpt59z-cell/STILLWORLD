from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
folder=Path('work/bell')
font='outputs/STILLWORLD-First-Light/pause/BodoniModa-Black.ttf'
def plate(name,lines,y,span):
 art=Image.new('RGBA',(1920,420));mask=Image.new('L',art.size);g=ImageDraw.Draw(mask)
 for line,h,space,center in lines:
  f=ImageFont.truetype(font,h)
  width=sum(f.getlength(ch) for ch in line)+space*(len(line)-1)
  assert width<1700
  x=960-width*.5
  for ch in line:
   g.text((round(x),center),ch,font=f,anchor='lm',fill=255,stroke_width=1,stroke_fill=255)
   x+=f.getlength(ch)+space
 def diamond(x,y,r):g.polygon([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],255)
 for d in [-1,1]:
  x=960+span*d
  g.line((x,y,x+d*133,y),235,2)
  diamond(x,y,5);diamond(x+137*d,y,3)
 if span==22:diamond(960,y,10)
 shadow=Image.new('RGBA',art.size,(8,4,18,255));shadow.putalpha(mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(7)))
 art.alpha_composite(shadow,(0,4))
 bg=Image.new('RGBA',art.size)
 b=ImageDraw.Draw(bg)
 for j in range(420):
  k=max(0,min(1,(j-135)/133));b.line((0,j,1920,j),(255,round(246-50*k),round(204-88*k)))
 art.paste(bg,(0,0),mask)
 art.save(folder/(name+'.png'))
plate('gone',[('LARKWELL VANISHED.',65,10,132),('His father was still inside.',87,1,261)],202,22)
plate('eight',[('EIGHT TRAVELERS',77,10,141),('SIXTEEN CHAPTERS',56,11,275)],211,22)
plate('subtitle',[('THE ROAD HOME',51,16,210)],210,414)
