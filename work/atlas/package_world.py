from pathlib import Path
import os, json, zipfile as zf, csv, struct
import pypdf
wk=Path(__file__).resolve().parents[1]
atlas=wk/'atlas'
out=wk.parent/'outputs'
def get(name):
 return json.loads((atlas/(name+'.json')).read_text())
mon=get('bestiary')
where=get('places')
rooms=get('rooms')
assert len(mon)==9 and len(where)==21 and len(rooms)==5
with (atlas/'monster-index.csv').open('w',newline='') as f:
 w=csv.writer(f)
 w.writerow(['Name','ID','Room','Location','Era','Signature move','Field sheet','Battle sheet','Field data','Battle data'])
 for room in rooms:
  for mid in room['pair']:
   w.writerow([mon[mid][0],mid,room['name'],room['location'],room['era'],mon[mid][1]]+[f'beasts/export/{mid}/{nm}' for nm in ('field.png','battle.png','field.json','battle.json')])
pdf=pypdf.PdfReader(out/'STILLWORLD-World-Atlas.pdf')
pages=[p.extract_text() for p in pdf.pages]
assert len(pages)==len(pdf.outline)==14
assert all(len(p)>140 for p in pages)
for name,p1,p2,*extra in where:
 assert name in pages[2]+pages[3], name
 for i,point in enumerate([p1,p2]):
  if point: assert name in pages[i],name
for i,room in enumerate(rooms):
 assert room['name'] in pages[i+6]
 for mid in room['pair']:
  assert mon[mid][0] in pages[i+6] and mon[mid][0] in ''.join(pages[-3:]),mid
print('Verified all locations and creatures,',len(pages),'bookmarked pages')
bundle={}
def add(p,k=None):
 assert p.exists(),p
 if not p.is_file() or p.name.startswith('.'): return
 key=k if k else p.relative_to(wk).as_posix()
 assert key not in bundle,key
 bundle[key]=p
add(atlas/'README.md','README.md')
for pattern in ['stage.cjs','maps.py','book.py','*.json','monster-index.csv','room-*.png','room-*.txt','arena-*.png','arena-*.txt','*-world.png','*-world.txt','cast/*.png','portraits/*.png','staged/*.png','staged/*.json']:
 for p in sorted(atlas.glob(pattern)):add(p)
for pattern in ['pack.cjs','export/**/*.png','export/**/*.json','raw/*.txt','raw/*.png']:
 for p in sorted((wk/'beasts').glob(pattern)):add(p)
for ext in ['png','txt']:add(wk/'battle'/'notes'/('keeper.'+ext),'beasts/raw/keeper-original.'+ext)
for name in ['STILLWORLD-Before.png','STILLWORLD-After.png']:add(out/name,'maps/'+name)
add(out/'STILLWORLD-Visible-Encounters.png','STILLWORLD-Visible-Encounters.png')
for scene in sorted((atlas/'staged').glob('*.json')):
 g=json.loads(scene.read_text())
 r=next(x for x in rooms if x['key']==scene.stem.split('-')[0])
 isbattle=scene.stem.endswith('-battle')
 assert set(guy['id'] for guy in g['actors'])==set(r['pair']+(['venn','sable','pip'] if isbattle else [r['lead']]))
 for guy in g['actors']:
  p=os.path.normpath('atlas/'+guy['src'])
  assert p in bundle,p
  assert 0<=guy['left']<=g['w']-guy['w'] and 0<=guy['top']<=g['h']-guy['h']
  if guy['id'] in mon:assert ('/battle/' if isbattle else '/field/') in p
 for im in [scene.with_suffix('.png'),atlas/g['background']]:
  assert im.relative_to(wk).as_posix() in bundle
  with im.open('rb') as raw:
   assert struct.unpack('>II',raw.read(24)[16:])==(g['w'],g['h'])
 print(scene.stem, ' '.join(guy['id'] for guy in g['actors']))
file=out/'STILLWORLD-World-Assets.zip'
prefix='STILLWORLD-World/'
with zf.ZipFile(file,'w',compression=zf.ZIP_DEFLATED) as z:
 for name,p in bundle.items():
  z.write(p,prefix+name,compress_type=zf.ZIP_STORED if name.endswith('.png') else zf.ZIP_DEFLATED)
with zf.ZipFile(file) as z:
 assert z.testzip() is None
 paths=[x[len(prefix):] for x in z.namelist()]
 frames=[p for p in paths if p.startswith('beasts/export/') and p.count('/')==4 and p.endswith('.png')]
 assert len(frames)==63
 assert sum('/field/' in x for x in frames)==27
 assert sum('/battle/' in x for x in frames)==36
 for ext in ['.json','.png']:
  assert sum(p.startswith('beasts/export/') and p.count('/')==3 and p.endswith(ext) for p in paths)==18
  assert sum(p.startswith('atlas/staged/') and p.endswith(ext) for p in paths)==12
 for group in ['room','arena']:
  assert sum(p.startswith('atlas/'+group+'-') and p.endswith('.png') for p in paths)==5
 assert sum(p.startswith('maps/') and p.endswith('.png') for p in paths)==2
 print(len(paths),'files,',file.stat().st_size,'bytes, archive OK')
