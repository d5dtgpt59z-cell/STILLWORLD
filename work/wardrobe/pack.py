from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/wardrobe')
story=d/'STILLWORLD-First-Light.html'
viewer=Path('../STILLWORLD-Theater.html')
practice=d/'STILLWORLD-Battle-Practice.html'
checks=Path('notes/checks/crossing')
out=Path('notes/checks/wardrobe')
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
current=digest(story)

for file in ['score','wardrobe','pause','chapter-one']:
    info=json.loads((out/(file+'.json')).read_text())
    assert info['htmlHash']==current and all(t['passed'] and not t['errors'] for t in info['tests'])
    if file!='chapter-one':assert {t['browser'] for t in info['tests']}=={'chromium','webkit','firefox'}
    if file=='score':assert all(len(t['tracks'])==25 for t in info['tests'])
    if file=='wardrobe':assert all(len(t['portraits'])==59 for t in info['tests'])
for browser in ['chromium','webkit','firefox']:
    info=json.loads((out/('practice-'+browser+'.json')).read_text())
    assert info['htmlHash']==digest(practice) and not info['errors'] and len(info['wins'])==5 and info['sound']['peak']>0
assert digest(d/'menu.mp4')==digest(Path('../STILLWORLD-Inventory.mp4'))
for note in [*Path('audio').glob('*.md'),Path('README.md'),Path('STILLWORLD-Game-Bible.md'),Path('../STILLWORLD-Theater/README.md'),*Path('theater').rglob('*.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-Inventory-Source.zip')
candidate=d/'archive.zip'
with zipfile.ZipFile(candidate,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
    for folder in [game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]:
        for p in sorted((Path('..')/folder).rglob('*')):
            if not p.is_file() or p.name.startswith('.') or p.suffix in ('.mp4','.pyc') or '__pycache__' in p.parts:continue
            if p.suffix in ('.js','.py','.cjs','.json','.md','.txt','.cpp','.hpp'):
                assert not any(s in p.read_text() for s in ['ELEVENLABS_API_KEY','xi-api-key','/Users/','/.hermes/']),p
            z.write(p,p.relative_to('..'))
with tempfile.TemporaryDirectory() as tmp,zipfile.ZipFile(candidate) as z:
    assert z.testzip() is None;z.extractall(tmp)
    folder=Path(tmp)/game
    for f in ['build.cjs','build-battles.cjs','theater/build.cjs']:
        subprocess.run(['node',f],cwd=folder,check=True)
    assert digest(Path(tmp)/story.name)==current
    assert digest(Path(tmp)/viewer.name)==digest(viewer)
    assert digest(Path(tmp)/'STILLWORLD-Battle-Practice.html')==digest(practice)
    for test in sorted((folder/'tests').glob('*.cjs')):
        data=subprocess.check_output(['node',str(test),'--json'],cwd=folder)
        saved=checks/(test.stem+'.json')
        if not saved.exists():saved=saved.with_suffix(".txt")
        assert data==saved.read_bytes(),test
    print('Verified identical rebuilds,',len(z.namelist()),'files, all extracted rules passed')
candidate.replace(archive)
print(archive,digest(archive),archive.stat().st_size,current)
