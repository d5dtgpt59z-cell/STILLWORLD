"""Run from the editable game folder. Validate staged builds and source before replacing release files."""
from pathlib import Path
import hashlib,json,zipfile,re,subprocess,sys,os,shutil,tempfile
d=Path('../../work/quests')
out=Path('..')
game=Path('STILLWORLD-First-Light')
archive=out/'STILLWORLD-Eight-Quests-Source.zip'
source=[game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]
story=d/'STILLWORLD-First-Light.html'
viewer=d/'STILLWORLD-Theater.html'
practice=d/'STILLWORLD-Battle-Practice.html'
reports=Path('notes/checks/personal')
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
            if '://' in dest:continue
            file,_,anchor=dest.partition('#')
            target=note.parent/file if file else note
            assert target.exists(),(note,dest)
            if anchor:
                titles=re.findall(r'^#+ (.*)$',target.read_text(),re.M)
                assert anchor in [re.sub(r'[^\w -]','',s.lower()).replace(' ','-') for s in titles],(note,dest)
def copycheck(label,p):
    t=json.loads(p.read_text())
    (reports/(label+'.json')).write_text(json.dumps(t,indent=2)+'\n')
    return t
def verified(label,folder,html=story):
    p=d/folder/'report.json'
    t=copycheck(label,p)
    if 'sha256' in t:assert t['sha256']==digest(html),label
    rows=t.get('tests',[t])
    assert rows and all(x['passed'] and not x.get('errors') for x in rows),label
    return rows
engines={'chromium','webkit','firefox'}
def check_reports():
    assert digest(d/'previous.html')==digest(out/story.name),'The previous release changed'
    entry=Path('index.html')
    for test in sorted(Path('tests').glob('*.cjs')):
        p=d/'rules'/(test.stem+'.json')
        assert not p.with_suffix('.log').stat().st_size and p.stat().st_size,test
        if test.stem in ['quest-growth','quest-stories','progression','gates','pacing']:copycheck(test.stem,p)
        if test.stem=='quest-battle':shutil.copyfile(p,reports/'quest-battle.txt')
    assert len(json.loads((reports/'quest-growth.json').read_text())['rewards'])==8
    assert json.loads((reports/'quest-stories.json').read_text())['answers']==16
    rows=verified('title','title')
    assert {x['browser'] for x in rows if x['cancelReset'] and x['start']=='ridge'}==engines
    upgrade=verified('upgrade','upgrade')[0]
    assert upgrade['previous']==digest(d/'previous.html') and upgrade['slot']==15 and upgrade['resumed']=='Hush'
    main=verified('campaign','final-main')[0]
    assert main['ending'] and main['chapters']==16 and main['battles']==32 and main['slot']==1
    assert len(main['quests'])==8 and all(q['step']==3 for q in main['quests'].values())
    p=verified('personal','final')[0]
    assert p['ending'] and len(p['quests'])==p['echoes']==8 and p['reloads']==5 and p['answer']==0
    r=verified('results','results')[0]
    assert [w['stage'] for w in r['wins']]==['east','bridge','mine']
    assert all(w['elapsed']>4 and w['reward']['coins']>0 and w['reward']['name'] for w in r['wins'])
    for b in engines:
        p=copycheck('practice-'+b,d/('practice-'+b)/'practice.json')
        assert p['htmlHash']==digest(practice) and not p['errors'] and len(p['wins'])==5 and p['sound']['peak']>0
    t=copycheck('theater',d/'theater/checks.json')
    assert t['viewer']==digest(viewer)
    assert {r['browser'] for r in t['tests'] if not r['errors'] and len(r['seek'])==16 and all(len(r['seek']['vow'+str(i)])==12 for i in range(8))}==engines
    encoded=copycheck('exports',d/'films/testing/encoded.json')
    assert len(encoded)==8 and all(x['sourceHashesMatched'] and len(x['frames'])==12 and max(x['meanAbsoluteGrayErrorAt320x180'])<4 for x in encoded.values())
    f=copycheck('frames',d/'films/allseek-webkit.json')
    assert len(f)==8 and all(not x['diff'] and x['changes']==288 for x in f.values())
    t=copycheck('wardrobe',d/'homeart/wardrobe/wardrobe.json')
    assert t['htmlHash']==digest(entry) and all(x['passed'] and len(x['portraits'])==62 and not x['errors'] for x in t['tests'])
    if not 'audit' in sys.argv or (d/'alt-final/report.json').exists():
        more=verified('alternates','alt-final',entry)
        if not 'audit' in sys.argv:
            assert {x['browser'] for x in more if x['ending'] and x['echoes']==8 and x['answer']==1}=={'webkit','firefox'}
    print('Story, title, equipment, battle, practice, films and upgrade checks complete.',flush=True)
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
            saved=d/'rules'/(test.stem+'.json')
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

