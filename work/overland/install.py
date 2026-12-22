from pathlib import Path
import hashlib,json,os,shutil,subprocess
w=Path(__file__).resolve().parent
root=w.parents[1]
out=root/'outputs'
checks=out/'STILLWORLD-First-Light/notes/checks/overland'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def data(path):return json.loads((w/path).read_text())
def copy(f,k):
 p=checks/k
 p.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(w/f,p)
files=data('delivery.json')
target=sha(w/'candidate.html')
assert target==files['STILLWORLD-First-Light.html']['sha256']==sha(w/'proof/STILLWORLD-First-Light.html')
for id in ['main','extended','compatibility','migrated','introtest','towns','postoffice','test/final','test/final-webkit','test/final-firefox']:
 path=id+'/report.json'
 test=data(path)
 assert test['sha256']==target and not test.get('errors') and test.get('passed',True),id
 if 'tests' in test:assert test['tests'] and all(t['passed'] and not t['errors'] for t in test['tests']),id
 if id in ('main','extended'):
  t=test['tests'][0]
  assert t['chapters']==16 and t['ending'] and t['battles']==(17 if id=='main' else 33)
  if id=='extended':assert len(t['quests'])==8 and all(q['step']==3 for q in t['quests'].values())
 if id=='towns':assert test['traversals']==600 and test['shopReload']
 if id=='postoffice':assert set('bunks chart gear mail mount-resumed exit boarding road arrival'.split())<=test['route'].keys()
 copy(path,id.split('/')[-1]+'.json')
links=data('links/links.json')
assert links['sha256']==target and not links['errors'] and [len(links[k]) for k in ['visits','doors','gates','paid']]==[72,18,6,10]
assert all(data('rules/checks.json').values())
for survey in data('nav.json'):
 assert all(p['dry'] and p['rock']<3 and (not p['dock'] or p['dock']['ocean']) for p in survey['sites'])
for p in ('links/links.json','rules/checks.json','delivery.json','build.log','nav.json','intro/Larkwell.json'):
 copy(p,Path(p).name)
copy('rules/roam.log','roam.json')
copy('rules/crossings.log','crossings.json')
for name in ['east-pier','boarding','road','mount-resumed']:
 copy('postoffice/'+name+'.jpg',name+'.jpg')
for name in ['atlas','air','boat','landship-cabin','reward','mount-moving']:
 copy('test/final/'+name+'.jpg',name+'.jpg')
video='test/reel-orison/STILLWORLD-Overland'
assert sha(checks/'World.mp4')==sha(w/(video+'.mp4'))
assert data(video+'.json')['sha256']==target
copy(video+'.json','World.json')
staged=[]
for name,meta in files.items():
 src=w/('candidate.html' if name.endswith('html') else name)
 assert sha(src)==meta['sha256']
 assert sha(out/name)==sha(w/'town-build'/name),name
 pending=w/(name+'.staged')
 assert not pending.exists()
 subprocess.run(['cp','-c',str(src),str(pending)],check=True)
 assert sha(pending)==meta['sha256']
 staged.append((name,pending))
for name,pending in reversed(staged):
 os.replace(pending,out/name)
 assert sha(out/name)==files[name]['sha256']
 print('Installed',name,files[name]['bytes'])
