from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/iii')
story=Path('../STILLWORLD-First-Light.html')
practice=d/'releases/STILLWORLD-Battle-Practice.html'
checks=Path('notes/checks/voyage')
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
current=digest(story)
assert current=='c439f374549010fdf820c406edaa24d1f2a056da062a9f82e8a280e59bc14793'
checks.mkdir(parents=True,exist_ok=True)
for f in sorted(Path('tests').glob('*.cjs')):
    p=d/'reports'/(f.stem+'.json')
    if f.stem in {'mine','engine','extra'}:
        assert p.stat().st_size
        shutil.copyfile(p,checks/(f.stem+'.txt'))
        continue
    assert json.loads(p.read_text()),p
    shutil.copyfile(p,checks/p.name)
pr=d/'practice/practice.json'
practice_check=json.loads(pr.read_text())
assert practice_check['htmlHash']==digest(practice) and len(practice_check['wins'])==5 and not practice_check['errors']
shutil.copyfile(pr,checks/'practice.json')
music=d/'score/music.json'
score=json.loads(music.read_text())
assert score['scoreHash']==digest(Path('ridge/sound.js')) and len(score['tests'])==18 and all(row['passed'] for row in score['tests'])
shutil.copyfile(music,checks/'music.json')
for suite,n in [('third',3),('fourth',3),('carry',3),('cantor-calm',1),('sounding-calm',1),('cantor-timed',1),('sounding-timed',1)]:
    f=d/'final'/suite/'report.json'
    if 'preview' in sys.argv and not f.exists():continue
    result=json.loads(f.read_text())
    if 'preview' in sys.argv and len(result['tests'])!=n:continue
    assert result['sha256']==current and len(result['tests'])==n and all(t['passed'] and not t.get('errors') for t in result['tests']),suite
    if suite!='carry':
        assert all(t['completed'] and t['reload'] and len(t['fights'])==(0 if 'calm' in suite else 4) for t in result['tests']),suite
    if 'timed' in suite:
        assert result['pace']==160
        print(suite,'seconds',result['tests'][0]['seconds'])
    shutil.copyfile(f,checks/(suite+'.json'));print(suite,'pass',n)
for note in [Path('README.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
if 'preview' in sys.argv:sys.exit(0)
assert (checks/'practice.json').exists()
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-The-Long-Rest.zip')
candidate=d/'archive.zip'
with zipfile.ZipFile(candidate,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
    for folder in [game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]:
        for p in sorted((Path('..')/folder).rglob('*')):
            if not p.is_file() or p.name.startswith('.') or p.suffix in ('.mp4','.pyc') or '__pycache__' in p.parts:continue
            if p.suffix in ('.js','.py','.cjs','.json','.md','.txt'):
                assert not any(s in p.read_text() for s in ['ELEVENLABS_API_KEY','xi-api-key','/Users/','/.hermes/']),p
            z.write(p,p.relative_to('..'))
with tempfile.TemporaryDirectory() as tmp,zipfile.ZipFile(candidate) as z:
    assert z.testzip() is None;z.extractall(tmp)
    folder=Path(tmp)/game
    for f in ['build.cjs','build-battles.cjs']:
        subprocess.run(['node',f],cwd=folder,check=True)
    assert digest(Path(tmp)/story.name)==current
    assert digest(Path(tmp)/'STILLWORLD-Battle-Practice.html')==digest(practice)
    for test in sorted((folder/'tests').glob('*.cjs')):
        data=subprocess.check_output(['node',str(test),'--json'],cwd=folder)
        saved=checks/(test.stem+'.json')
        if not saved.exists():saved=saved.with_suffix(".txt")
        assert data==saved.read_bytes(),test
    print('Verified identical rebuilds,',len(z.namelist()),'files, all extracted rules passed')
candidate.replace(archive)
print(archive,digest(archive),archive.stat().st_size,current)
