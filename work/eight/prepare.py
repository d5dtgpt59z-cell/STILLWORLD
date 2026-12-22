from pathlib import Path
d=Path('../../work/eight')
base=Path('../../work/wardrobe/pack.py').read_text()
s=base[:base.index('for file in [')].replace("work/wardrobe","work/eight").replace("viewer=Path('../STILLWORLD-Theater.html')","viewer=d/'STILLWORLD-Theater.html'").replace("checks=Path('notes/checks/crossing')","checks=Path('notes/checks/round')").replace("out=Path('notes/checks/wardrobe')","")
s+="""
checks.mkdir(parents=True,exist_ok=True)
for label,html,folder in [('complete',story,'complete'),('peace',story,'peace'),('handoff',story,'transfer/expanded')]:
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
    shutil.copyfile(report,checks/(label+'.json'))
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
"""
s+=base[base.index('for note in ['):].replace('STILLWORLD-Inventory-Source.zip','STILLWORLD-One-House-at-a-Time-Source.zip').replace("saved=checks/(test.stem+'.json')","saved=d/'rules'/(test.stem+'.json')")
(d/'pack.py').write_text(s)
