from pathlib import Path
import json,shutil
w=Path.cwd()
o=w.parents[1]/'outputs'
s=o/'STILLWORLD-First-Light'
sha=json.load(open('delivery.json'))['STILLWORLD-First-Light.html']['sha256']
for name in ['qa/final/towns/links','qa/final/depths/report','qa/talk/report']:
 d=json.load(open(name+'.json'))
 assert d['sha256']==sha and not d.get('errors')
assert 'media 390 []' in Path('qa/website2.log').read_text()
files=[a.relative_to('backup/source') for a in Path('backup/source').rglob('*.js')]
for f in files:
 assert (s/f).read_bytes()==(w/'backup/source'/f).read_bytes()
exec(Path('install.py').read_text())
for f in files:shutil.copyfile(w/'staging/STILLWORLD-Compact'/f,s/f)
shutil.copyfile(o/'index.html',w/'backup/index.html')
shutil.copyfile(w/'public/index.html',o/'index.html')
for k in json.load(open('files.json')):
 f=Path(k).relative_to('stillworld')
 if f.parts[0]=='stillworld':shutil.copyfile(w/'public'/f,o/f)
