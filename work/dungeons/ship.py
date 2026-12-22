"""Run from the editable game folder. Validate staged builds and source before replacing release files."""
from pathlib import Path
import hashlib,json,zipfile,re,subprocess,sys,os,shutil,tempfile
d=Path('../../work/dungeons')
out=Path('..')
game=Path('STILLWORLD-First-Light')
archive=out/'STILLWORLD-Continuous-Maps-Source.zip'
source=[game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]
story=d/'STILLWORLD-First-Light.html'
viewer=d/'STILLWORLD-Theater.html'
practice=d/'STILLWORLD-Battle-Practice.html'
reports=Path('notes/checks/fields')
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
            if anchor and target.name=='FieldPreview.html':
                assert anchor in {str(i) for i in range(1,17)} and (Path('dungeons/starts')/(anchor+'.json')).is_file()
                assert 'selectedField()' in target.read_text()
                continue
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
    assert digest(d/'prior.html')==digest(out/story.name),'Previous release changed'
    entry=Path('index.html')
    for test in sorted(Path('tests').glob('*.cjs')):
        p=d/'rules'/(test.stem+'.json')
        assert not p.with_suffix('.log').stat().st_size and p.stat().st_size,test
        if test.stem.startswith(('copper-','deep-')) or test.stem in ['field-paths','progression','gates','pacing']:copycheck(test.stem,p)
    fp=Path('FieldPreview.html')
    tour=verified('preview','preview',fp)[0]
    assert tour['separate'] and tour['wins']==14 and tour['chapters']==list(range(1,17)) and tour['reloads']==5
    assert {x['browser'] for x in verified('access','access',fp) if x['wins']==1 and x['chapters']==[2]}=={'webkit','firefox'}
    assert verified('grove','grove-final',fp)[0]['wins']==1
    for item in ['explored','shortcut','destination','device']:
        assert digest(Path('notes/fields')/(item+'.png'))==digest(d/'grove-final'/('field-02-'+item+'.png'))
    for name,wins,level in [('main',17,40),('campaign',33,42)]:
        x=verified(name,name)[0]
        assert x['ending'] and x['chapters']==16 and x['battles']==wins and x['slot']==1 and x['progression'][-1]['level']==level
        if name=='campaign':assert len(x['quests'])==8 and all(q['step']==3 for q in x['quests'].values())
    assert len(x['charts'])>=106
    rows=verified('upgrade','upgrade/shipping')
    assert {x['case'] for x in rows if x['nextChapter']=='sound' and x['preserved'] and x['mainSlotUntouched'] and x['secondContinue']}=={'before','inside','past'}
    assert json.loads((reports/'upgrade.json').read_text())['previous']==digest(d/'prior.html')
    r=verified('results','results',entry)[0]
    assert [w['stage'] for w in r['wins']]==['east','bridge','copper','mine']
    assert all(w['elapsed']>4 and w['reward']['coins']>0 and w['reward']['name'] for w in r['wins'])
    p=copycheck('practice',d/'practice/practice.json')
    assert p['htmlHash']==digest(practice) and not p['errors'] and len(p['wins'])==5 and p['sound']['peak']>0
    print('Standalone dungeon, preview, two campaigns, saves, results and practice checked.',flush=True)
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
            (Path(tmp)/target.name).unlink()
        subprocess.run(['node','copper/preview.cjs'],cwd=folder,check=True)
        assert digest(folder/'Copperworks.html')==digest(Path('Copperworks.html'))
        subprocess.run(['node','dungeons/preview.cjs'],cwd=folder,check=True)
        assert digest(folder/'FieldPreview.html')==digest(Path('FieldPreview.html'))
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

