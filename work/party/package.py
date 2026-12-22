import zipfile, json
from pathlib import Path
out=Path('../../outputs')
dest=out/'STILLWORLD-Character-Assets.zip'
names=set()
with zipfile.ZipFile(dest,'w') as z:
 def add(p,name=None):
  p=Path(p)
  key='STILLWORLD-Characters/'+(name or str(p))
  assert key not in names and p.is_file() and p.stat().st_size, key
  names.add(key)
  z.write(p,key,compress_type=zipfile.ZIP_STORED if p.suffix in ['.png','.webp'] else zipfile.ZIP_DEFLATED)
 for file in ['README.md','build-viewer.cjs','view.html','viewer.js','type.js','read.cjs','pack.cjs','check.cjs','roster.cjs','sky.webp','reference.html','references.py','test-viewer.py']:
  add(file)
 add(out/'STILLWORLD-Cast.html','STILLWORLD-Cast.html')
 for f in sorted(Path('source').rglob('*')):
  if f.suffix in ['.png','.json','.gpl']:add(f)
 for a in json.loads(Path('source/manifest.json').read_text())['actors']:
  add('references/'+a['name']+'.png')
  for kind in ['faces','model','walk','battle']:
   for ext in ['png','txt']:add('raw/'+a['id']+'/'+kind+'.'+ext)
 for ext in ['png','txt']:
  add('raw/contact.'+ext)
  for k in ['venn','venn-facing','venn-field','venn-shock','sable','sable-study','sable-field']:
   add('../art/'+k+'.'+ext,'intro-art/'+k+'.'+ext)
with zipfile.ZipFile(dest) as z:
 assert z.testzip()==None
 assert len([n for n in names if '/frames/' in n])==232
 assert len([n for n in names if '/raw/' in n and n.endswith('.txt')])==33
 assert len([n for n in names if '/source/' in n and n.endswith('.png')])==264
 assert len([n for n in names if '/references/' in n])==8
 assert z.read('STILLWORLD-Characters/STILLWORLD-Cast.html')==(out/'STILLWORLD-Cast.html').read_bytes()
 print('Checked',len(names),'members,',round(dest.stat().st_size/1024/1024,1),'MiB')
