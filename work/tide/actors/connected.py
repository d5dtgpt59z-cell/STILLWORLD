from PIL import Image
from pathlib import Path
path=Path('outputs/STILLWORLD-The-Tide-Room/assets')
for who in ('venn','sable'):
 src=Image.open(path/f'{who}-field.png').convert('RGBA')
 cols=src.width//96;rows=src.height//96//4
 bad=[]
 out=Image.new('RGB',(8*96,4*96),(43,55,63))
 for d in range(4):
  heights=[];sites=[]
  for f in range(cols*rows+(4 if who=="venn" else 0)):
   sx,sy=f%cols*96,(d*rows+f//cols)*96
   if f>=80:sx,sy=(4*d+f-80)*96,20*96
   cell=src.crop((sx,sy,sx+96,sy+96))
   box=cell.getbbox()
   heights.append(box[3]-box[1])
   sites.append(box[3])
   if f in [14,16,19,21,44,47,52,57]:
    out.paste(cell,([14,16,19,21,44,47,52,57].index(f)*96,d*96),cell)
   body={(x,y) for x in range(box[0],box[2]) for y in range(box[1],box[3]) if cell.getpixel((x,y))[3]>0}
   blobs=[]
   while body:
    p=body.pop()
    stack=[p]
    group=[p]
    while stack:
     x,y=stack.pop()
     for i in (-1,0,1):
      for j in (-1,0,1):
       q=(x+i,y+j)
       if q in body:
        body.remove(q)
        stack.append(q);group.append(q)
    blobs.append((len(group),group[0]))
   blobs.sort(reverse=True)
   if len(blobs)>1: bad.append((d,f,blobs[1:]))
  print(who,d,min(heights),max(heights),min(sites),max(sites))
 print('disconnected',len(bad),bad[:12])
 if who=='venn':out.resize((4*out.width,4*out.height),Image.Resampling.NEAREST).save('work/tide/actors/close.png')
