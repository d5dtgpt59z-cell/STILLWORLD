from pathlib import Path
import zipfile
base=Path('game')
dest=Path('../outputs/STILLWORLD-The-Road-Home-Source.zip')
with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(base.rglob('*')):
  if p.is_file() and not p.name.startswith('.') and 'captures' not in p.parts and p.name!='STILLWORLD.html':
   z.write(p,Path('STILLWORLD')/p.relative_to(base))
 for p in sorted(Path('art').glob('*')):
  if p.suffix in ('.txt','.png'):
   z.write(p,Path('STILLWORLD')/p)
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 print(len(z.namelist()), 'files',dest.stat().st_size,'bytes')
 z.extractall('package-test')
