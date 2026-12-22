from pathlib import Path
import shutil,subprocess
base=Path('backup/source')
game=Path('../../outputs/STILLWORLD-First-Light')
kit=Path('staging/STILLWORLD-Compact')
delta=[]
for file in base.rglob('*.js'):
 f=file.relative_to(base)
 if not (game/f).exists():continue
 if f.as_posix() in ['assets.js','theater/stems.js','cinema/voices.js','audio/bank.js','compact/world.js']:continue
 if (game/f).read_bytes()!=file.read_bytes():
  delta.append(str(f))
  if not (kit/f).read_bytes()==(game/f).read_bytes():
   subprocess.run(['node','--check',str(game/f)],check=True)
   shutil.copyfile(game/f,kit/f)
print(delta)
Path('changes.txt').write_text('\n'.join(delta)+'\n')
subprocess.run(['node',str(kit/'build.cjs'),str(Path('candidate.html').resolve())],check=True)
