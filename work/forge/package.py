import zipfile,subprocess
from pathlib import Path
out=Path('outputs')
source=Path('work/battle')
name='STILLWORLD-The-Bell-Keeper'
bundle=out/(name+'-Source.zip')
with zipfile.ZipFile(bundle,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in sorted(source.rglob('*')):
  if f.is_file() and f.suffix in ['.cjs','.js','.html','.md','.py','.txt','.png'] and 'captures' not in f.parts:
   z.write(f,name+'/'+str(f.relative_to(source)))
 z.write(out/(name+'.html'),name+'/'+name+'.html')
with zipfile.ZipFile(bundle) as z:
 assert z.testzip()==None
 print(len(z.namelist()),'members verified')
 dest=Path('work/forge/package-check')
 z.extractall(dest)
 folder=dest/name
 subprocess.run(['node','build.cjs','rebuilt.html'],cwd=folder,check=True)
 assert (folder/'rebuilt.html').read_bytes()==(out/(name+'.html')).read_bytes()
 data=subprocess.check_output(['node','tests/engine.cjs'],cwd=folder)
 print(data.decode().splitlines()[-1])
 print('Verified identical rebuild')
