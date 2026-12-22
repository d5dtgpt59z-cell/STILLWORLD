from pathlib import Path
import json,subprocess,hashlib
out=Path('../../work/compact/rules')
results={}
for p in sorted(Path('tests').glob('*.cjs')):
 b=subprocess.check_output(['node',str(p),'--json'])
 (out/(p.stem+'.json')).write_bytes(b)
 old=Path('../../work/dungeons/rules')/(p.stem+'.json')
 results[p.name]=[hashlib.sha256(b).hexdigest(),old.exists() and b==old.read_bytes()]
 print(p.stem,results[p.name][1],flush=True)
(out/'checks.json').write_text(json.dumps(results,indent=2)+'\n')
