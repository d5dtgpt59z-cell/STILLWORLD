from pathlib import Path
import json,hashlib,zipfile,tempfile,subprocess,shutil
base=Path('../work/guide')
target=Path('STILLWORLD-First-Light/notes/checks')
chapter=Path('STILLWORLD-First-Light.html')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for d,name in [('party','final'),('quiet','quiet'),('saves','checkpoint-release'),('paced','paced-release'),('effects','effects'),('departure','departure'),('guide','guide')]:
 f=base/d/'report.json'
 data=json.loads(f.read_text())
 assert len(data['tests'])==(1 if d=='paced' else 3)
 assert all(i['passed'] and not i.get('errors') for i in data['tests'])
 assert sha(chapter)==(data['sha256'][chapter.name] if d=='effects' else data['htmlHash'])
 shutil.copy2(f,target/(name+'.json'))
h=sha(Path('STILLWORLD-Battle-Practice.html'))
assert json.loads((target/'guide.json').read_text())['practiceHash']==h
assert json.loads((base/'decisions.json').read_text())['runs']==120
shutil.copy2(base/'decisions.json',target/'decisions.json')
shutil.copy2(base/'guide/keeper-fist.png',target.parent/'Sables-Guide.png')
reports=[]
for n in ('chromium','webkit','firefox'):
 d=json.loads((base/('practice-'+n)/'practice.json').read_text())
 assert d['htmlHash']==h and len(d['wins'])==5 and not d['errors'] and d['relayDamage']==243
 reports.append(d)
(target/'practice.json').write_text(json.dumps(reports,indent=2)+'\n')
shutil.copy2(base/'test-motion.json',target/'motion.json')
shutil.copy2(base/'party/shots/relay.png',target.parent/'Relay.png')
legacy=json.loads((base/'legacy.json').read_text())
assert legacy['htmlHash']==sha(chapter) and all(t['passed'] for t in legacy['tests']) and len(legacy['tests'])==4
shutil.copy2(base/'legacy.json',target/'legacy.json')
assert json.loads((base/'growth.json').read_text())['simulations']==240
shutil.copy2(base/'growth.json',target/'growth.json')
assert sha(base/'balance.json')==sha(target/'atb.json')
for k in ['departure','legacy','growth','practice','final','quiet','checkpoint-release','paced-release','effects']:
 print(k,'report verified')
print('Verified both current standalone files and all reports')
subprocess.run(['python3','../work/slice/deliver.py'],check=True)
with zipfile.ZipFile("STILLWORLD-The-Seventh-Minute.zip") as z,tempfile.TemporaryDirectory() as td:
 for m in z.namelist():
  if m.startswith("STILLWORLD-First-Light/"):z.extract(m,td)
 folder=Path(td)/"STILLWORLD-First-Light"
 subprocess.run(['node','build-battles.cjs'],check=True,cwd=folder)
 assert sha(Path(td)/'STILLWORLD-Battle-Practice.html')==h
 subprocess.run(['node','tests/motion.cjs'],cwd=folder,check=True,stdout=subprocess.DEVNULL)
 assert subprocess.check_output(['node','tests/growth.cjs'],cwd=folder)==(target/'growth.json').read_bytes()
 assert subprocess.check_output(['node','tests/decisions.cjs'],cwd=folder)==(target/'decisions.json').read_bytes()
 print('Training checks matched in the extracted archive')
 print('Practice rebuild identical, all poses verified')
