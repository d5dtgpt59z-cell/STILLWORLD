from pathlib import Path
import json,shutil,subprocess
s=Path('backup/source')
g=Path('../../outputs/STILLWORLD-First-Light')
kit=Path('staging/STILLWORLD-Compact')
names=[x.relative_to(s) for x in s.rglob('*.js')]
assert len(names)==16
assert all((g/f).read_bytes()==(s/f).read_bytes() for f in names)
depths=json.load(open('qa/final/depths/report.json'))
assert depths['passed'] and depths['sha256']==json.load(open('delivery.json'))['STILLWORLD-First-Light.html']['sha256']
for f in names:shutil.copyfile(kit/f,g/f)
assert all((g/f).read_bytes()==(kit/f).read_bytes() for f in names)
subprocess.run(['python3','install.py'],check=True)
