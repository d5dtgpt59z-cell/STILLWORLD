from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/theater')
story=Path('../STILLWORLD-First-Light.html')
viewer=Path('../STILLWORLD-Theater.html')
practice=d/'practice.html'
checks=Path('notes/checks/crossing')
out=Path('notes/checks/theater')
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
current=digest(story)
controls=json.loads((d/'controls/checks.json').read_text())
assert controls['game']==current and controls['viewer']==digest(viewer)
assert {r['browser'] for r in controls['tests'] if not r['errors']}=={'webkit','chromium','firefox'}
walk=json.loads((d/'final-walk/report.json').read_text())
assert walk['htmlHash']==current and walk['wild'] and walk['tests'][0]['passed'] and not walk['tests'][0]['errors']
shutil.copyfile(d/'controls/checks.json',out/'playback.json')
shutil.copyfile(d/'final-walk/report.json',out/'chapter-one.json')
info=json.loads((out/'encoded.json').read_text())
assert len(info)==5
for f in Path('../STILLWORLD-Theater').glob('*.json'):
    reel=json.loads(f.read_text())
    assert reel['sha256']==digest(f.with_suffix('.mp4'))==info[reel['id']]['video']
    shutil.copyfile(f,out/f.name)
print('Playback, story and export checks passed.')
for note in [Path('README.md'),Path('STILLWORLD-Game-Bible.md'),Path('../STILLWORLD-Theater/README.md'),*Path('theater').rglob('*.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
if 'preview' in sys.argv:sys.exit(0)
practice_status=json.loads((d/'battle/practice.json').read_text())
assert practice_status['htmlHash']==digest(practice) and len(practice_status['wins'])==5 and not practice_status['errors']
shutil.copyfile(d/'battle/practice.json',out/'practice.json')
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-Theater-Source.zip')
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
    assert digest(Path(tmp)/viewer.name)==controls["viewer"]
    assert digest(Path(tmp)/'STILLWORLD-Battle-Practice.html')==digest(practice)
    for test in sorted((folder/'tests').glob('*.cjs')):
        data=subprocess.check_output(['node',str(test),'--json'],cwd=folder)
        saved=checks/(test.stem+'.json')
        if not saved.exists():saved=saved.with_suffix(".txt")
        assert data==saved.read_bytes(),test
    print('Verified identical rebuilds,',len(z.namelist()),'files, all extracted rules passed')
candidate.replace(archive)
print(archive,digest(archive),archive.stat().st_size,current)
