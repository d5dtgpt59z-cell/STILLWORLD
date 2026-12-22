from pathlib import Path
import os,zipfile,json,hashlib,subprocess
w=Path(__file__).resolve().parent
root=w.parents[1]
kit=root/'work/compact/kit/STILLWORLD-Compact'
game=w/'candidate.html'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
html="STILLWORLD-First-Light.html"
assert sha(game)=='68f2ddfd144ca55ef2d410126d5fb0d7956f92d33ff02f5fd61aaec8e75f6551'
names=['STILLWORLD-First-Light.zip','STILLWORLD-Compact-Source.zip']
files={html:{'sha256':sha(game),'bytes':game.stat().st_size}}
for i,name in enumerate(names):
 path=w/name
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
  if i:
   for file in sorted(kit.rglob('*')):
    if not file.is_file() or any(p.startswith('.') for p in file.relative_to(kit).parts):continue
    assert not file.is_symlink() and file.name!=html
    z.write(file,file.relative_to(kit.parent).as_posix())
  else:
   z.write(game,html)
 with zipfile.ZipFile(path) as z:
  assert z.testzip() is None
  if i:
   test=w/'proof'
   z.extractall(test)
   result=test/html
   subprocess.run(['node',str(test/kit.name/'build.cjs'),str(result)],check=True)
   assert sha(result)==sha(game)
  else:
   assert z.namelist()==[html] and z.read(html)==game.read_bytes()
  files[name]={'sha256':sha(path),'bytes':path.stat().st_size,'entries':len(z.namelist())}
for k,v in files.items():print(k,v,round(v['bytes']/1048576,2))
(w/'delivery.json').write_text(json.dumps(files,indent=2)+'\n')
