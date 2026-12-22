from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/v')
tested=d/'STILLWORLD-First-Light.html'
story=d/'dialogue/STILLWORLD-First-Light.html'
practice=d/'STILLWORLD-Battle-Practice.html'
checks=Path('notes/checks/crossing')
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
current=digest(story)
assert current=='5e7da55c9fe234bcc7774036f263ea7f6a2d36d1a5ed638e01eb233605a2db5b'
tested_hash=digest(tested)
assert tested_hash=='a6d2bd8746b305ada38e1244226715a63aa8ca10f55877fd2ad7f2aa2612b49c'
checks.mkdir(parents=True,exist_ok=True)
for f in sorted(Path('tests').glob('*.cjs')):
    p=d/'reports'/(f.stem+'.json')
    if f.stem in {'mine','engine','extra'}:
        assert p.stat().st_size
        shutil.copyfile(p,checks/(f.stem+'.txt'))
        continue
    assert json.loads(p.read_text()),p
    shutil.copyfile(p,checks/p.name)
pr=d/'battle/practice/practice.json'
practice_check=json.loads(pr.read_text())
assert practice_check['htmlHash']==digest(practice) and len(practice_check['wins'])==5 and not practice_check['errors']
shutil.copyfile(pr,checks/'practice.json')
for which,count in [('music',36),('oldmusic',18)]:
    f=d/which/'music.json'
    score=json.loads(f.read_text())
    assert len(score['tests'])==count and all(t['passed'] for t in score['tests']) and score['scoreHash']==digest(Path('ridge/sound.js'))
    shutil.copyfile(f,checks/(which+'.json'))
fx=d/'battle/spindle-effects.json'
renders=json.loads(fx.read_text())['tests']
assert len(renders)==4 and all(t['passed'] and not t['errors'] and len(t['fights'])==6 for t in renders)
shutil.copyfile(fx,checks/fx.name)
for suite,n in [('journey',1),('quiet',3),('timed',1),('upgrade',2)]:
    f=d/suite/'report.json'
    if 'preview' in sys.argv and not f.exists(): continue
    result=json.loads(f.read_text())
    if 'preview' in sys.argv and len(result['tests'])!=n:continue
    assert result['sha256']==tested_hash and len(result['tests'])==n and all(t['passed'] and not t.get('errors') for t in result['tests']),suite
    if suite!='upgrade':
        assert all(t['completed'] and t['reload'] and len(t['chapters'])==3 and len(t['transfers'])==2 and len(t['fights'])==(0 if suite=='quiet' else 12) for t in result['tests']),suite
    else:
        assert result['previous']==digest(d/'baseline.html') and {(t['transfer']['choice'], t['transfer']['selected']) for t in result['tests']}=={('voice',True),('voice',False)}
    if suite=='timed':
        assert result['pace']==160
        print(suite,'seconds',result['tests'][0]['seconds'])
    shutil.copyfile(f,checks/(suite+'.json'));print(suite,'pass',n)
changes=[('P3 The signatures. We’re on the delivery sheet too.','P3 Look. We’re all on the delivery sheet too.'),('Y0 I know you did.', 'Y0 I heard it go.')]
content=tested.read_bytes()
for old,new in changes:
    assert content.count(old.encode())==1
    assert len(old.split())==len(new.split())
    content=content.replace(old.encode(),new.encode())
assert content==story.read_bytes()
del content
proof=dict(previous=tested_hash,release=current,changes=changes,otherBytesIdentical=True)
(checks/'dialogue.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False)+chr(10))
for suite,browser,n,fights in [('review-quiet','webkit',3,0),('review-battle','chromium',1,4),('review-firefox','firefox',1,0)]:
    f=d/suite/'report.json'
    if 'preview' in sys.argv and not f.exists():continue
    result=json.loads(f.read_text())
    assert result['sha256']==current and len(result['tests'])==1
    test=result['tests'][0]
    assert test['browser']==browser and test['passed'] and not test['errors'] and test['completed'] and test['reload'],suite
    assert len(test['chapters'])==n and len(test['fights'])==fights
    assert test['chapters'][-1]['chapter']==7
    shutil.copyfile(f,checks/(suite+'.json'));print(suite,'pass',browser)
for note in [Path('README.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
if 'preview' in sys.argv:sys.exit(0)
assert (checks/'practice.json').exists()
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-One-Good-Evening.zip')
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
