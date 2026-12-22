from pathlib import Path
import json,hashlib,zipfile,tempfile,subprocess,shutil
base=Path('../work/motion')
target=Path('STILLWORLD-First-Light/notes/checks')
chapter=Path('STILLWORLD-First-Light.html')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for d,name in [('party','final'),('quiet','quiet'),('saves','checkpoint-release'),('paced','paced-release'),('effects','effects')]:
 f=base/d/'report.json'
 data=json.loads(f.read_text())
 assert len(data['tests'])==(1 if d=='paced' else 3)
 assert all(i['passed'] and not i.get('errors') for i in data['tests'])
 assert sha(chapter)==(data['sha256'][chapter.name] if d=='effects' else data['htmlHash'])
 shutil.copy2(f,target/(name+'.json'))
h=sha(Path('STILLWORLD-Battle-Practice.html'))
reports=[]
for n in ('chromium','webkit','firefox'):
 d=json.loads((base/('practice-'+n)/'practice.json').read_text())
 assert d['htmlHash']==h and len(d['wins'])==5 and not d['errors'] and d['relayDamage']==243
 reports.append(d)
(target/'practice.json').write_text(json.dumps(reports,indent=2)+'\n')
shutil.copy2(base/'test-motion.json',target/'motion.json')
shutil.copy2(base/'party/shots/relay.png',target.parent/'Relay.png')
assert sha(base/'reel/before.json')==sha(base/'reel/after.json')
print('Verified current game and matched animation traces')
subprocess.run(['python3','../work/slice/deliver.py'],check=True)
with zipfile.ZipFile("STILLWORLD-The-Seventh-Minute.zip") as z,tempfile.TemporaryDirectory() as td:
 for m in z.namelist():
  if m.startswith("STILLWORLD-First-Light/"):z.extract(m,td)
 folder=Path(td)/"STILLWORLD-First-Light"
 subprocess.run(['node','build-battles.cjs'],check=True,cwd=folder)
 assert sha(Path(td)/'STILLWORLD-Battle-Practice.html')==h
 subprocess.run(['node','tests/motion.cjs'],cwd=folder,check=True,stdout=subprocess.DEVNULL)
 print('Practice rebuild identical, all poses verified')
