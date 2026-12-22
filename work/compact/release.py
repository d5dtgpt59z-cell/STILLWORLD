"""Check the finished game, compare all campaign evidence, package and install once."""
from pathlib import Path
import hashlib,json,zipfile,sys,os,shutil,tempfile,subprocess
work=Path(__file__).resolve().parent
root=work.parents[1];out=root/'outputs';src=out/'STILLWORLD-First-Light'
ship=out/'STILLWORLD-First-Light.html'
candidate=work/'checked.html';prior=root/'work/dungeons/STILLWORLD-First-Light.html'
proof=work/'qa/output/playwright/checked'
report=lambda p:json.loads(p.read_text())
hashfile=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
digest=hashfile(candidate);size=report(work/'size.json')
assert digest==size['sha256']==hashfile(work/'repro.html')==hashfile(work/'portable-rebuild.html')
assert size['size']==candidate.stat().st_size and size['size']<50_000_000
previous=hashfile(prior)
evidence={'size':work/'size.json','direct':work/'direct/report.json','maps':work/'tiles.json','summary':proof/'summary.json','panel':proof/'panel/report.json'}
for folder in ['chromium','quick','live','walk','webkit-265','expanded']:
 evidence[folder]=proof/folder/'report.json'
for name,f in evidence.items():
 r=report(f)
 assert r.get('sha256',r.get('checked'))==digest and not r.get('errors'),name
 if 'tests' in r:
  assert all(t['passed'] and not t['errors'] for t in r['tests'])
 if name in ['direct','expanded']:
  t=r['tests'][0]
  assert t['chapters']==16 and t['ending'] and t['slot']==1
  if name=='direct':assert t['battles']==17 and t['progression'][-1]['level']==40
  else:assert len(t['charts'])>=106 and len(t['quests'])==8 and t['battles']==33 and t['progression'][-1]['level']==42
 if name=='live':assert len(r['chapters'])==16 and r['resumed16']
 if name=='maps':assert len(r['maps'])==95 and sum(m['cells'] for m in r['maps'].values())==size['cells']
 if name=='summary':assert r['oldShopSaveContinued'] and r['oldRelease']==previous
 if name in ['live','walk','panel']:assert r['passed']
checks=report(work/'rules/checks.json')
assert len(checks)==32 and all(q[1] for q in checks.values())
evidence['rules']=work/'rules/checks.json'
def zipcheck(f,entries):
 with zipfile.ZipFile(f,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
  for name,p in entries:
   assert p.is_file() and not p.is_symlink() and not name.startswith('/') and '..' not in name
   if p.suffix in ('.js','.cjs','.html','.md','.json'):
    assert not any(q in p.read_bytes() for q in (b'/Users/',b'xi-api-key',b'ELEVENLABS_API_KEY',b'/private/var/folders/'))
   z.write(p,name)
 with zipfile.ZipFile(f) as z:
  assert z.testzip()==None
  for name,p in entries:assert z.read(name)==p.read_bytes()
 print(f.name,f.stat().st_size,'bytes',len(entries),'files',hashfile(f),flush=True)
 return f
kit=work/'kit'
files=[(p.relative_to(kit).as_posix(),p) for p in sorted(kit.rglob('*')) if p.is_file() and not p.name.startswith('.')]
sources=zipcheck(work/'STILLWORLD-Compact-Source.zip',files)
with tempfile.TemporaryDirectory(dir=work) as tmpdir:
 folder=Path(tmpdir)/'STILLWORLD-Compact'
 with zipfile.ZipFile(sources) as z:z.extractall(tmpdir)
 subprocess.run(['node','build.cjs'],cwd=folder,check=True)
 assert hashfile(folder/ship.name)==digest
player=zipcheck(work/'STILLWORLD-First-Light.zip',[(ship.name,candidate)])
if '--install' not in sys.argv:sys.exit()
assert hashfile(ship) in (previous,digest)
d=src/'notes/checks/compact';d.mkdir(parents=True,exist_ok=True)
for name,p in evidence.items():shutil.copy2(p,d/(name+'.json'))
(d/'delivery.json').write_text(json.dumps({('outputs/'+ship.name if p==candidate else 'work/dungeons/'+ship.name if p==prior else 'outputs/'+p.name):{'sha256':hashfile(p),'bytes':p.stat().st_size} for p in (candidate,player,sources,prior)},indent=2)+'\n')
for p in [sources,player,candidate]:
 dest=out/(ship.name if p==candidate else p.name)
 if p!=candidate and dest.exists(): assert hashfile(dest)==hashfile(p)
 if p==candidate and hashfile(dest)==digest:continue
 temp=work/('set-'+p.name)
 subprocess.run(['cp','-c',p,temp],check=True)
 assert hashfile(temp)==hashfile(p)
 temp.replace(dest)
 assert hashfile(dest)==hashfile(p)
print('Verified install',hashfile(ship))
