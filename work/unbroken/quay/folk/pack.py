from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
import struct
out=P('../../../outputs')
maps=P('folk/maps')
assert len(list(maps.glob('*.obj')))==6 and len(list(maps.glob('*.png')))==12
with ZipFile(out/'STILLWORLD-Townsfolk.zip','w',ZIP_DEFLATED) as z:
 for f in maps.glob('*.obj'):
  name=f.stem
  lines=f.read_text().splitlines()
  assert len([l for l in lines if l.startswith('vt ')])==len([l for l in lines if l.startswith('v ')])==1296
  z.writestr('maps/'+name+'.obj','mtllib '+name+'.mtl\nusemtl '+name+'\n'+'\n'.join(lines)+'\n')
  z.writestr('maps/'+name+'.mtl','newmtl '+name+'\nKd 1 1 1\nmap_Kd '+name+'.png\n')
  assert f.with_suffix('.png').read_bytes()!=(maps/(name+'-blink.png')).read_bytes()
 for f in maps.glob('*.png'):
  assert struct.unpack('>II',f.read_bytes()[16:24])==(1024,512)
  z.write(f,'maps/'+f.name)
 for src in ['gallery.html','three.min.js','cast.js','townsfolk.js','market.js','../THREE-LICENSE.txt']:
  z.write(src,'source/'+P(src).name)
 z.write(out/'STILLWORLD-Townsfolk.png','Lineup.png')
 z.writestr('README.txt','''STILLWORLD / Market townsfolk
Lineup, left to right
Florist, sailor, herbalist
Smith, courier, navigator

Each OBJ is a bare head with UV coordinates and normals. Keep its MTL and PNG in the same folder. The matching -blink PNG swaps onto the same UVs. Use sRGB for both 1024 x 512 color textures. The seam runs down the back of the head.

Open source/gallery.html in a WebGL browser for the dressed busts. Hair, clothes and accessories are generated separately in market.js. The head profiles are in cast.js. Edit townsfolk.js to change the palette, features or expression textures. The browser source is self-contained.
''')
with ZipFile(out/'STILLWORLD-Townsfolk.zip') as z:assert z.testzip() is None
