from PIL import Image, ImageDraw
s=Image.open('outputs/STILLWORLD-The-Tide-Room/assets/venn-field.png').convert('RGBA')
o=Image.new('RGB',(768,384),(81,87,93));d=ImageDraw.Draw(o)
for r in range(4):
 for i in range(8):
  x=(10+i if i<4 else r*4+i-4)*96
  y=(5*r if i<4 else 20)*96
  if r==2 and i>3:d.line((i*96+70,192,i*96+70,255),fill=(180,82,30),width=3)
  im=s.crop((x,y,x+96,y+96))
  o.paste(im,(i*96,r*96),im)
o.resize((1536,768),Image.Resampling.NEAREST).save('work/tide/actors/extras.png')
