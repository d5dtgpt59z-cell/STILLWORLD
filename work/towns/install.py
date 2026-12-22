from pathlib import Path
import hashlib,json,os,shutil,subprocess
w=Path(__file__).resolve().parent
root=w.parents[1]
out=root/'outputs'
checks=out/'STILLWORLD-First-Light/notes/checks/towns'
files=json.loads((w/'delivery.json').read_text())
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def load(path):return json.loads((w/path).read_text())
target=sha(w/'candidate.html')
assert target==files['STILLWORLD-First-Light.html']['sha256']
for id in ['direct','expanded','quick','browser']:
 test=load(id+'/report.json')
 assert test['sha256']==target and all(t['passed'] and not t['errors'] for t in test['tests'])
 if id in ('direct','expanded'):
  t=test['tests'][0]
  assert t['chapters']==16 and t['ending'] and t['battles']==(17 if id=='direct' else 33)
  if id=='expanded':assert len(t['quests'])==8 and all(q['step']==3 for q in t['quests'].values())
links=load('links/links.json')
assert links['sha256']==target and not links['errors'] and [len(links[k]) for k in ['visits','doors','gates','paid']]==[72,18,6,10]
assert all(v[1] for v in load('rules/checks.json').values())
runs=load('testhelper/browsers.json')
assert runs['videoSha256']==sha(w/'testhelper/Lantern-Bay.mp4') and runs['sha256']==target
for b in runs['tests']:
 d=load('testhelper/'+b['path'])
 assert d['sha256']==target and d['passed'] and d['traversals']==600 and d['shopReload']
def copy(f,k):
 p=checks/k
 p.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(w/f,p)
for name in ('direct','expanded','browser','quick'):copy(name+'/report.json',name+'.json')
for name in ('browsers.json','Lantern-Bay.json','Lantern-Bay.mp4','back-of-shop.jpg','street-door.jpg','nell-weapon.jpg','same-step.jpg',*(b['path'] for b in runs['tests'])):copy('testhelper/'+name,name)
for path in ('links/links.json','rules/checks.json','delivery.json','build.log'):copy(path,Path(path).name)
for img in (w/'links').glob('*-map.jpg'):copy(img,'maps/'+img.name)
assert len(list((checks/'maps').glob('*.jpg')))==30
staged=[]
for name,meta in files.items():
 src=w/('candidate.html' if name.endswith('html') else name)
 assert sha(src)==meta['sha256']
 assert sha(out/name)==sha(w/'previous'/name),name
 pending=w/(name+'.staged')
 assert not pending.exists()
 subprocess.run(['cp','-c',str(src),str(pending)],check=True)
 staged.append((name,pending))
for name,pending in reversed(staged):
 os.replace(pending,out/name)
 assert sha(out/name)==files[name]['sha256']
 print('Installed',name,files[name]['bytes'])
