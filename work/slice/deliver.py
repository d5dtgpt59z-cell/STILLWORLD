from pathlib import Path
import zipfile,json,hashlib,tempfile,subprocess,shutil
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
game=Path('STILLWORLD-First-Light')
t=Path('STILLWORLD-Trailer')
c=Path('STILLWORLD-Cutscenes')
for n in ['final','quiet','checkpoint-release','paced-release']:
 d=json.loads((game/'notes/checks'/(n+'.json')).read_text())
 assert sha(game.with_suffix('.html'))==d['htmlHash']
 assert all(v['passed'] and not v.get('errors') for v in d['tests'])
 print(n,len(d['tests']),d['tests'][0].get('chapterSeconds','saves passed'))
for f in [t/'Timeline.json',*c.glob('0*.json')]:
 v=t.with_suffix('.mp4') if f.parent==t else f.with_suffix('.mp4')
 assert sha(v)==json.loads(f.read_text())['sha256']
 print(v,v.stat().st_size)
archive=Path('STILLWORLD-The-Seventh-Minute.zip')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for folder in (game,t,c):
  for p in sorted(folder.rglob('*')):
   if not p.is_file() or p.name.startswith('.') or p.suffix in ('.mp4','.pyc') or '__pycache__' in p.parts:continue
   if p.suffix in ('.js','.py','.cjs','.json','.md','.txt'):
    assert not any(s in p.read_text() for s in ['ELEVENLABS_API_KEY','xi-api-key','/Users/','/.hermes/']),p
   z.write(p)
with zipfile.ZipFile(archive) as z,tempfile.TemporaryDirectory() as td:
 assert z.testzip() is None
 z.extractall(td)
 assert len(list((Path(td)/c/'takes').glob('*.mp3')))==12
 subprocess.run(['node','build.cjs'],cwd=Path(td)/game,check=True)
 assert sha(Path(td)/game.with_suffix('.html'))==sha(game.with_suffix('.html'))
 print('Verified',len(z.infolist()),'source files',archive.stat().st_size,sha(archive))
