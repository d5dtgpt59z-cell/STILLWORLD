from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/eight')
story=Path('../STILLWORLD-First-Light.html')
viewer=d/'STILLWORLD-Theater.html'
practice=d/'STILLWORLD-Battle-Practice.html'
checks=Path('notes/checks/round')

def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
current=digest(story)


checks.mkdir(parents=True,exist_ok=True)
# Upgrade on the preceding VIII release was a separate test of real VII files.
prev=checks/'handoff.json'
if prev.exists() and 'previous' in json.loads(prev.read_text()):shutil.copyfile(prev,checks/'upgrade-before-title.json')

for label,html,folder in [('complete',story,'final-complete'),('peace',story,'final-peace'),('handoff',Path('index.html'),'final-transfer')]:
    report=d/folder/'report.json'
    data=json.loads(report.read_text())
    assert data['sha256']==digest(html),label
    assert data['tests'] and all(t['passed'] and not t['errors'] for t in data['tests']),label
    if label=='complete':
        assert all(t['ending'] and len(t['pets'])==6 and len(t['fights'])==3 for t in data['tests'])
    if label=='peace':
        assert set(t['browser'] for t in data['tests'])=={'webkit','firefox'}
    if label=='handoff':
        assert {t['choice'] for t in data['tests']}=={True,False}
    (checks/(label+'.json')).write_text(json.dumps(data,indent=2)+'\n')
for browser in ['chromium','webkit','firefox']:
    report=d/('practice-'+browser)/'practice.json'
    info=json.loads(report.read_text())
    assert info['htmlHash']==digest(practice) and not info['errors'] and len(info['wins'])==5 and info['sound']['peak']>0
    shutil.copyfile(report,checks/('practice-'+browser+'.json'))
for test in sorted(Path('tests').glob('*.cjs')):
    data=subprocess.check_output(['node',str(test),'--json'])
    (d/'rules'/(test.stem+'.json')).write_bytes(data)
    if test.stem in ('round','postmaster'):(checks/(test.stem+'.json')).write_bytes(data)
print('Checked keyboard reports, art and rules',flush=True)
for note in [*Path('audio').glob('*.md'),Path('README.md'),Path('STILLWORLD-Game-Bible.md'),Path('../STILLWORLD-Theater/README.md'),*Path('theater').rglob('*.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-One-House-at-a-Time-Source.zip')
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
        saved=d/'rules'/(test.stem+'.json')
        if not saved.exists():saved=saved.with_suffix(".txt")
        assert data==saved.read_bytes(),test
    print('Verified identical rebuilds,',len(z.namelist()),'files, all extracted rules passed')
candidate.replace(archive)
print(archive,digest(archive),archive.stat().st_size,current)
