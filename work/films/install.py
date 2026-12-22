from pathlib import Path
import hashlib,os,subprocess,json,shutil
w=Path(__file__).resolve().parent
out=w.parents[1]/'outputs'
docs=out/'STILLWORLD-First-Light/notes/checks/films'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
files=json.loads((w/'delivery.json').read_text())
digest=sha(w/'candidate.html')
assert digest==sha(w/'proof/STILLWORLD-First-Light.html')
for k in ('direct','alternate','migration'):
 p=w/k/'report.json'
 d=json.loads(p.read_text())
 assert d['sha256']==digest and all(t['passed'] and not t['errors'] for t in d['tests'])
 if k!='migration':
  t=d['tests'][0]
  assert t['ending'] and t['chapters']==16
  cues=[r.split()[1] for r in (w/(k+'.log')).read_text().splitlines() if r.startswith('Film post')]
  assert len(cues)==9 and cues[-1]==('postTalk' if k=='alternate' else 'postTwo')
  print(k,t['battles'],cues)
  (docs/(k+'-films.json')).write_text(json.dumps(cues))
 shutil.copy2(p,docs/(k+'.json'))
for name in ['delivery.json','screen.json','frames.json']:shutil.copy2(w/name,docs/name)
files['STILLWORLD-Theater.html']={'sha256':sha(w/'Theater.html')}
staged=[]
for name,info in files.items():
 source=w/({'STILLWORLD-First-Light.html':'candidate.html','STILLWORLD-Theater.html':'Theater.html'}.get(name,name))
 assert sha(source)==info['sha256'] and sha(out/name)==sha(w/'before'/name)
 tmp=w/(name+'.new')
 subprocess.run(['cp','-c',str(source),str(tmp)],check=True)
 staged.append((tmp,out/name))
for tmp,target in reversed(staged):
 os.replace(tmp,target)
 assert sha(target)==files[target.name]['sha256']
 print('Installed',target.name)
