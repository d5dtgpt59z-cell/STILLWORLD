"""Run from the editable game folder. Validate staged builds and source before replacing release files."""
from pathlib import Path
import hashlib,json,zipfile,re,subprocess,sys,os,shutil,tempfile
d=Path('../../work/finish')
out=Path('..')
game=Path('STILLWORLD-First-Light')
archive=out/'STILLWORLD-The-Road-Home-Complete-Source.zip'
source=[game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]
story=d/'STILLWORLD-First-Light.html'
viewer=d/'STILLWORLD-Theater.html'
practice=d/'STILLWORLD-Battle-Practice.html'
reports=Path('notes/checks/complete')
reports.mkdir(parents=True,exist_ok=True)
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def sources():
    for folder in source:
        for p in sorted((out/folder).rglob('*')):
            if not p.is_file() or p.suffix in ('.mp4','.pyc') or '__pycache__' in p.parts or any(part.startswith('.') for part in p.relative_to(out).parts):continue
            assert not p.is_symlink(),p
            if p.suffix in ('.js','.py','.cjs','.json','.md','.txt','.cpp','.hpp','.html'):
                data=p.read_bytes()
                assert not any(s in data for s in [b'ELEVENLABS_API_KEY',b'xi-api-key',b'/Users/',b'/.hermes/',b'/private/var/folders/']),p
            yield p
def links():
    for note in [*Path('audio').glob('*.md'),Path('README.md'),Path('STILLWORLD-Game-Bible.md'),Path('../STILLWORLD-Theater/README.md'),*Path('theater').rglob('*.md'),*Path('notes').glob('*.md')]:
        for dest in re.findall(r'\]\(([^ )]+)\)',note.read_text()):
            if '://' not in dest:assert (note.parent/dest).exists(),(note,dest)
def copycheck(label,p):
    t=json.loads(p.read_text())
    (reports/(label+'.json')).write_text(json.dumps(t,indent=2)+'\n')
    return t
def verified(label,folder,html=story):
    p=d/folder/'report.json'
    t=copycheck(label,p)
    if 'sha256' in t:assert t['sha256']==digest(html),label
    rows=t.get('tests',[t])
    assert rows and all(x['passed'] and not x['errors'] for x in rows),label
    return rows
engines={'chromium','webkit','firefox'}
def check_reports():
    # Source checks record the index fingerprint. Standalone checks cover the bundled content.
    for f in ['early/fights','early/peace','late/finalbattle','late/finalpeace','shoptest','final-quiet']:
        rows=verified(f.replace('/','-'),f,Path('index.html'))
        if f=='shoptest':assert rows[0]['ending'] and rows[0]['receipts']['archive']=='archive'
        if f=='final-quiet':assert {x['browser'] for x in rows if x['ending']}==engines
    t=copycheck('theater',d/'theater/checks.json')
    assert digest(viewer)==t['viewer'] and {x['browser'] for x in t['tests'] if not x['errors']}==engines
    for b in engines:
        p=copycheck('practice-'+b,d/('latest-'+b)/'practice.json')
        assert p['htmlHash']==digest(practice) and not p['errors'] and len(p['wins'])==5 and p['sound']['peak']>0
    for test in sorted(Path('tests').glob('*.cjs')):
        p=d/'final-rules'/(test.stem+'.json')
        assert not p.with_name(test.name+'.log').stat().st_size and p.stat().st_size
        if test.stem in ['guardians','return']:copycheck(test.stem,p)
    if 'audit' in sys.argv:return
    t=copycheck('encoded',d/'encoded/encoded.json')
    assert len(t)==8 and all(u['sourceHashesMatched'] and max(u['meanAbsoluteGrayErrorAt320x180'])<4 for u in t.values())
    rows=verified('title','final-title')
    assert {x['browser'] for x in rows if x['cancelReset'] and x['start']=='ridge'}==engines
    row=verified('journey','release')[0]
    assert row['ending'] and row['slot']==1 and row['chapters']==16 and len(row['party'])==8
    upgrade=verified('upgrade','newupgrade')[0]
    assert upgrade['previous']==digest(d/'before.html') and upgrade['slot']==8 and upgrade['stage']=='soundings'
    assert digest(d/'before.html')==digest(out/story.name),'The previous release changed'
    print('All game, viewer, practice, video and upgrade reports verified.',flush=True)
def compress():
    candidate=d/'archive.zip'
    with zipfile.ZipFile(candidate,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
        for p in sources():
            codec=zipfile.ZIP_STORED if p.suffix in ('.png','.webp','.jpg','.mp3','.woff2','.ogg') else zipfile.ZIP_DEFLATED
            z.write(p,p.relative_to(out),compress_type=codec)
    print('Checking archive',candidate.stat().st_size,flush=True)
    with tempfile.TemporaryDirectory() as tmp,zipfile.ZipFile(candidate) as z:
        assert z.testzip() is None
        z.extractall(tmp)
        folder=Path(tmp)/game
        for f,target in [('build.cjs',story),('build-battles.cjs',practice),('theater/build.cjs',viewer)]:
            subprocess.run(['node',f],cwd=folder,check=True)
            assert digest(Path(tmp)/target.name)==digest(target),target
        scripts=sorted((folder/'tests').glob('*.cjs'))
        for test in scripts:
            results=subprocess.check_output(['node',str(test),'--json'],cwd=folder)
            saved=d/'final-rules'/(test.stem+'.json')
            assert results==saved.read_bytes(),test
        print('Verified identical rebuilds,',len(z.namelist()),'files and',len(scripts),'test suites.',flush=True)
    return candidate
check_reports()
links()
files=list(sources())
print('Links and files checked',len(files),flush=True)
if 'audit' in sys.argv:sys.exit()
candidate=compress()
for p in [practice,viewer,story]:
    dest=out/p.name
    if dest.exists() and not (d/('prior-'+p.name)).exists():subprocess.run(['cp','-c',dest,d/('prior-'+p.name)],check=True)
    pending=d/('checked-'+p.name)
    subprocess.run(['cp','-c',p,pending],check=True)
    assert digest(pending)==digest(p)
    pending.replace(dest)
candidate.replace(archive)
for p in [out/story.name,out/practice.name,out/viewer.name,archive]:print(p.name,digest(p),p.stat().st_size)

