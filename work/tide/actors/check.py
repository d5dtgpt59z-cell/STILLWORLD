from PIL import Image,ImageDraw
from pathlib import Path
path=Path('outputs/STILLWORLD-The-Tide-Room/assets')
for who in ('venn','sable'):
 src=Image.open(path/f'{who}-field.png').convert('RGBA')
 cols=src.width//96; rows=src.height//96//4
 idxs=[[0,2,4,5,6,7,8,9],[10,11,12,13,14,15,0,0],[16,19,23,26,30,33,37,40],[44,48,53,57,62,66,71,75]][:4 if who=='venn' else 1]
 dst=Image.new('RGB',(96*8,96*len(idxs)*3),(83,81,99))
 for r,d in enumerate([0,3,2]):
  for j,idx in enumerate(idxs):
   for i,f in enumerate(idx):
    sx,sy=f%cols*96,(d*rows+f//cols)*96
    cell=src.crop((sx,sy,sx+96,sy+96))
    dst.paste(cell,(i*96,(r*len(idxs)+j)*96),cell)
 dst.resize((dst.width*2,dst.height*2),Image.Resampling.NEAREST).save(f'work/tide/actors/{who}-check.png')
