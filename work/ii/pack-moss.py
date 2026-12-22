from pathlib import Path
import shutil,subprocess,hashlib,json,zipfile,tempfile,sys,re
d=Path('../../work/ii')
story=Path('../STILLWORLD-First-Light.html')
practice=d/'rebuilt-practice.html'
checks=Path('notes/checks/lantern')
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
current=digest(story)
assert current==digest(d/'rebuilt-story.html')
checks.mkdir(parents=True,exist_ok=True)
baseline=digest(d/'before-moss.html')
delta=json.loads((d/'mossqa/diff.json').read_text())
assert delta['current']==current and delta['previous']==baseline and delta['otherRenderedAssetsAndCodeIdentical']
assert delta['row']=='Moss' and len(delta['changedPixelsPerFrame'])==32
shutil.copyfile(d/'mossqa/diff.json',checks/'moss-art.json')
for script,stem,n in [('mossqa','moss',3),('mossplay','grove-final',1),('shops','coast',3),('explore','timed',1),('silence','bypass',3),('ferry','patrol',3),('connections','handoff',6)]:
    f=d/script/'report.json'
    if 'preview' in sys.argv and not f.exists():continue
    result=json.loads(f.read_text())
    expected=current if script in ('mossqa','mossplay') else baseline
    assert result.get('sha256',result.get('htmlHash'))==expected,script
    if script=='mossplay':assert len(result['tests'][0]['fights'])==6 and result['tests'][0]['completed']
    if script=='mossqa':assert all(t['exited'] and len(t['views'])==3 for t in result['tests'])
    if 'preview' in sys.argv and len(result['tests'])!=n:continue
    assert len(result['tests'])==n and all(t['passed'] and not t.get('errors') for t in result['tests']),script
    if script=='explore':
        r=result['tests'][0];assert len(r['fights'])==6 and r['completed'] and result['pace']==160
    if script=='silence':assert all(t['completed'] and not t['fights'] for t in result['tests'])
    if script=='ferry':assert all(t['completed'] and len(t['fights'])==2 for t in result['tests'])
    if script=='connections':assert all(t['shortcutIndependent'] and t['reload'] for t in result['tests'])
    shutil.copyfile(f,checks/(stem+'.json'));print(stem,'pass',n)
for key in ('motion','growth','grove-battle','trading','counters','decisions','balance'):
    results=d/'rules'/(key+'.json')
    assert json.loads(results.read_text())
    shutil.copyfile(results,checks/(key+'.json'))
if (d/'practice/practice.json').exists():
    practice_check=json.loads((d/'practice/practice.json').read_text())
    assert practice_check['htmlHash']==digest(practice) and len(practice_check['wins'])==5 and not practice_check['errors']
    shutil.copyfile(d/'practice/practice.json',checks/'practice.json')
for note in [Path('README.md'),*Path('notes').glob('*.md')]:
    for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
        if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
print('Documentation links OK')
if 'preview' in sys.argv:sys.exit(0)
assert (checks/'practice.json').exists()
game=Path('STILLWORLD-First-Light')
archive=Path('../STILLWORLD-The-Lantern-Grove.zip')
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
        if saved.exists():assert data==saved.read_bytes(),test
    print('Verified identical rebuilds,',len(z.namelist()),'files, all extracted rules passed')
candidate.replace(archive)
print(archive,digest(archive),archive.stat().st_size,current)
