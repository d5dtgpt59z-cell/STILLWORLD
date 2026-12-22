from pathlib import Path
import hashlib,os,subprocess,json,shutil
w=Path(__file__).resolve().parent
out=w.parents[1]/'outputs'
docs=out/'STILLWORLD-First-Light/notes/checks/chase'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
files=json.loads((w/'delivery.json').read_text())
digest=sha(w/'candidate.html')
assert digest==sha(w/'proof/STILLWORLD-First-Light.html')
for k in ('verified','carry','fight','full'):
 d=json.loads((w/k/'report.json').read_text())
 if k!='full':assert digest==d['sha256']
 assert all(t['passed'] and not t.get('errors') for t in d['tests'])
staged=[]
for name,info in files.items():
 src=w/('candidate.html' if name.endswith('.html') else name)
 assert sha(src)==info['sha256'] and sha(out/name)==sha(w/'before'/name)
 pending=w/(name+'.staged')
 subprocess.run(['cp','-c',str(src),str(pending)],check=True)
 staged.append((pending,out/name))
for new,old in reversed(staged):os.replace(new,old)
docs.mkdir(exist_ok=True,parents=True)
for k in ('verified','carry','fight','full'):shutil.copy2(w/k/'report.json',docs/(k+'.json'))
for k in ('delivery.json','survey.json','verified/patrol.png','verified/mill-bridge.png','verified/depart-coast.png'):shutil.copy2(w/k,docs/Path(k).name)
print('Installed',digest,(out/'STILLWORLD-First-Light.html').stat().st_mtime_ns)
