from PIL import Image
from pathlib import Path
p=Path('hubs')
out=Image.new('RGB',(1180,1005))
for i,k in enumerate(['city','pilgrim','bay']):
 for j,t in enumerate(['map','repaired']):
  f=p/('16-'+k+'-'+t+'.jpg')
  if not f.exists():continue
  im=Image.open(f);im.thumbnail((590,335));out.paste(im,(j*590,i*335))
out.save(p/'compare.jpg',quality=91)
