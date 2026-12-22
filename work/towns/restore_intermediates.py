"""Optional reconstruction of temporary build inputs from the saved, verified releases.
Existing files are never overwritten. Run from this project when making a new build."""
import zipfile, shutil
from pathlib import Path
wk=Path(__file__).resolve().parents[1]
out=wk.parent/'outputs'
if shutil.disk_usage(wk).free < 400_000_000:raise SystemExit('Wait for sufficient room to unpack duplicate working art.')
for name,base,folder in [('The-Road-Home-Source','STILLWORLD/art/','art'),('Character-Assets','STILLWORLD-Characters/raw/','party/raw'),('Character-Assets','STILLWORLD-Characters/source/','party/source'),('Character-Assets','STILLWORLD-Characters/references/','party/references'),('World-Assets','STILLWORLD-World/atlas/staged/','atlas/staged')]:
 with zipfile.ZipFile(out/('STILLWORLD-'+name+'.zip')) as z:
  for k in z.namelist():
   if not k.startswith(base) or not k.endswith('.png'):continue
   dest=wk/folder/k[len(base):]
   if not dest.resolve().is_relative_to((wk/folder).resolve()):continue
   if not dest.exists() and not dest.is_symlink():
    dest.parent.mkdir(exist_ok=True,parents=True)
    data=z.read(k)
    with dest.open('xb') as f:f.write(data)
for n in ['bridge.png','keeper.png']:
 dest=wk/'forge'/n
 if not dest.exists() and not dest.is_symlink():shutil.copyfile(wk/'battle/notes'/n,dest)
