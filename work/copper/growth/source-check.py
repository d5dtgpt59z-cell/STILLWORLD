from pathlib import Path
from types import SimpleNamespace
import json,runpy,tempfile,shutil,sys
scope=runpy.run_path('tests/copper-upgrade.py')
wd=Path('../../work/copper/growth')
opts=SimpleNamespace(html=Path('index.html'),out=wd,clip_display=True,wild=False,paced=None,all=False,shots=False,alternate=False)
old=wd.parent/'prior.html'
with scope['run'].sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
    game=Path(tmp)/'STILLWORLD-First-Light.html'
    shutil.copyfile(old,game)
    browser=pw.chromium.launch()
    row={'errors':[]}
    records=scope['open_game'](browser,game,opts,row,'previous')
    print(list(records),flush=True)
    for label in ['mine','paid','bough','works']:
        if label=='works' and not Path('copper/works.js').is_file():break
        print(label,scope['open_game'](browser,opts.html,opts,row,label,records[label]),row,flush=True)
    browser.close()
    assert not row['errors'],row
