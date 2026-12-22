from pathlib import Path
import json,shutil,zipfile,hashlib
root=Path('web8/stillworld')
folder=root/'stillworld'
folder.mkdir(exist_ok=True,parents=True)
for f in ['index.html','stillworld/first-flight.js']:
 (root/f.replace('first-flight','cast-flight')).write_text((Path('web/stillworld')/f).read_text().replace('stillworld/first-flight.','stillworld/cast-flight.'))
shutil.copyfile('cast-flight-final.mp4',folder/'cast-flight.mp4')
h={}
with zipfile.ZipFile('cast08.zip','w') as z:
 for a in sorted(root.rglob('*')):
  if a.is_file():
   a.chmod(0o644)
   name=a.relative_to('web8').as_posix()
   z.write(a,name)
   h[name]=hashlib.sha256(a.read_bytes()).hexdigest()
   shutil.copyfile(a,Path('preview')/name)
assert len(h)==3
Path('hashes8.json').write_text(json.dumps(h))
