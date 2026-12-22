"""Run from the editable game folder. Validate staged builds and source before replacing release files."""
from pathlib import Path
import hashlib,json,zipfile,re,subprocess,sys,os,shutil,tempfile
d=Path('../../work/balance16')
out=Path('..')
game=Path('STILLWORLD-First-Light')
archive=out/'STILLWORLD-Progression-Source.zip'
source=[game,Path('STILLWORLD-Trailer'),Path('STILLWORLD-Cutscenes')]
story=d/'final/STILLWORLD-First-Light.html'
viewer=out/'STILLWORLD-Theater.html'
practice=d/'STILLWORLD-Battle-Practice.html'
reports=Path('notes/checks/progression')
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
    assert rows and all(x['passed'] and not x.get('errors') for x in rows),label
    return rows
engines={'chromium','webkit','firefox'}
def check_reports():
    entry=Path('index.html')
    for label,folder in [('handoff','handoff'),('no-summons','nopets'),('prepared','prepared'),('departure','departure')]:
        rows=verified(label,folder,entry)
        if label=='prepared':
            assert {x['browser'] for x in rows if x['ending'] and x['reloads']==5 and 'archive' in x['receipts']}==engines
        if label=='no-summons':assert rows[0]['ending'] and 'postmaster' in rows[0]['fights'] and not rows[0]['pets']
        if label=='handoff':assert len(rows)==2 and all(x['xp']==199 and x['shortcutIndependent'] for x in rows)
    for label,src in [('wardrobe','ui/expanded/wardrobe'),('pause','ui/pause/pause'),('legacy','legacy')]:
        t=copycheck(label,d/(src+'.json'))
        assert t['htmlHash']==digest(entry) and all(x['passed'] and not x.get('errors') for x in t['tests'])
        if label=='wardrobe':assert len(t['tests'][0]['portraits'])==62
    first=copycheck('opening',d/'ui/required/report.json')
    assert all(first[k]['required'] and first[k]['restore'] for k in ['bridge','mine'])
    for b in engines:
        p=copycheck('practice-'+b,d/('practice-'+b)/'practice.json')
        assert p['htmlHash']==digest(practice) and not p['errors'] and len(p['wins'])==5 and p['sound']['peak']>0
    for test in sorted(Path('tests').glob('*.cjs')):
        p=d/'final-rules'/(test.stem+'.json')
        assert not p.with_name(test.name+'.log').stat().st_size and p.stat().st_size,test
        if test.stem in ['guardians','return','pacing','progression','gates','trading','outfitters']:copycheck(test.stem,p)
    gates=json.loads((reports/'gates.json').read_text())
    assert gates['passed'] and len(gates['chapters'])==14
    prog=json.loads((reports/'progression.json').read_text())
    guide=Path('notes/Progression.md').read_text().splitlines()
    for row in prog['rows']:
        low,high=row['low'],row['high']
        n=row['chapter']
        expected="| {} | {} | {:,} | {:,} |".format(low['end'],high['end'],low['xp'],high['xp'])
        assert any(s.endswith(expected) for s in guide),n
    upgrade=verified('upgrade','final/upgrade')[0]
    assert upgrade['previous']==digest(d/'previous.html') and upgrade['slot']==8 and upgrade['stage']=='soundings'
    assert digest(d/'previous.html')==digest(out/story.name),'The previous release changed'
    if 'audit' in sys.argv:return
    rows=verified('title','final/title')
    assert {x['browser'] for x in rows if x['cancelReset'] and x['start']=='ridge'}==engines
    lamps=verified('lamps','final/lamps')[0]
    assert lamps['completed'] and lamps['fights']
    candidate=d/story.name
    for kind in ['direct','expanded']:
        before=verified('rendered-'+kind,'journeys/package-'+kind,candidate)[0]
        row=verified(kind,'final/journeys/package-'+kind)[0]
        assert row['ending'] and row['slot']==1 and row['chapters']==16 and len(row['party'])==8
        assert row['clippedDisplay'] and not before.get('clippedDisplay')
        for k in ['progression','choices','battles','receipts','party','route','reloads']:
            if k=='progression':
                for a,b in zip(before[k],row[k],strict=True):
                    # Different new-game seeds can roll different road monsters.
                    for s in ['chapter','stage','level','xp','battleCount','skillPoints','coins','storySteps','party']:
                        assert a[s]==b[s],(kind,k,s,a,b)
            elif k=='choices':
                # Sightings depend on the random patrol seed. Preserve all player decisions.
                clean=lambda r:{a:b for a,b in r[k].items() if not a.startswith(('met_','saw_'))}
                assert clean(before)==clean(row)
            else:assert before[k]==row[k],(k,before[k],row[k])
    for sub in ['journeys','final/journeys']:
        subprocess.run(['python3','-B','tests/journey_report.py',d/sub,'--prefix','package-'],check=True)
    shutil.copyfile(d/'final/journeys/package-progression-chromium.md','notes/Campaign-results.md')
    print('All story, title, practice, upgrade and balance checks passed.',flush=True)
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
for p in [practice,story]:
    dest=out/p.name
    if dest.exists() and not (d/('prior-'+p.name)).exists():subprocess.run(['cp','-c',dest,d/('prior-'+p.name)],check=True)
    pending=d/('checked-'+p.name)
    subprocess.run(['cp','-c',p,pending],check=True)
    assert digest(pending)==digest(p)
    pending.replace(dest)
candidate.replace(archive)
for p in [out/story.name,out/practice.name,archive]:print(p.name,digest(p),p.stat().st_size)

