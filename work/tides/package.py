from pathlib import Path
import zipfile,hashlib,json
root=Path('public')
base=Path('../../outputs')
old=zipfile.ZipFile(base/'STILLWORLD-site-04.zip')
hashes={}
with zipfile.ZipFile(base/'STILLWORLD-site-05.zip','w',zipfile.ZIP_DEFLATED,compresslevel=3) as full,zipfile.ZipFile('tides05.zip','w',zipfile.ZIP_DEFLATED,compresslevel=3) as deploy:
 for f in sorted(root.rglob('*')):
  if not f.is_file() or f.name.startswith('.'):continue
  key='stillworld/'+f.relative_to(root).as_posix()
  data=f.read_bytes()
  full.write(f,key)
  if key in old.namelist() and old.read(key)==data:continue
  hashes[key]=hashlib.sha256(data).hexdigest()
  deploy.write(f,key)
for name in [base/'STILLWORLD-site-05.zip','tides05.zip']:
 with zipfile.ZipFile(name) as z:assert z.testzip()==None
Path('files.json').write_text(json.dumps(hashes,indent=2))
print(len(hashes))
