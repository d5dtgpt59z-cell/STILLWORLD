"""Verify the puzzle crop in real Chapter XV against the old standalone."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path('tests').resolve()))
from finish import Finale, CLOCK, sync_playwright
from types import SimpleNamespace
import numpy as np
from PIL import Image
import hashlib,json
folder=Path(__file__).resolve().parent/'output/playwright/checked/panel'
folder.mkdir(exist_ok=True,parents=True)
class Reached(Exception):pass
class Puzzle(Finale):
    def shot(self,name):
        if name!='field-15-device':return
        self.check(self.d['lock']=='deep','No puzzle')
        self.page.screenshot(path=folder/(self.opts.label+'.png'))
        raise Reached()
    def test(self):
        self.load_game()
        self.from_book(15)
        self.enter('minutes')
        self.dialogue()
        self.use(self.d['goal'])
        self.use(self.d['goal'])
        self.use('bell')
        try:
            self.use('gate')
            if self.mode=='cinema':
                self.tap('x')
                self.dialogue()
        except Reached:return
        raise AssertionError('Did not reach field mechanism')
result={'errors':[]}
with sync_playwright() as pw:
    for label,src in [('checked','../../work/compact/checked.html'),('old','../../work/dungeons/STILLWORLD-First-Light.html')]:
        source=Path(src)
        opts=SimpleNamespace(label=label,html=source,chapter=15,alternate=False,paced=None)
        with source.open('rb') as f:result[label]=hashlib.file_digest(f,'sha256').hexdigest()
        b=pw.chromium.launch()
        try:
            p=b.new_page(viewport={'width':960,'height':540},offline=True)
            p.add_init_script(CLOCK)
            p.on('pageerror',lambda e:result['errors'].append(str(e)))
            Puzzle(p,opts,None).test()
        finally:b.close()
a,b=[np.array(Image.open(folder/(label+'.png')).convert('L'),dtype=float) for label in ('checked','old')]
result['lumaMAE']=round(float(np.abs(a-b).mean()),2)
result['lumaCorr']=round(float(np.corrcoef(a.ravel(),b.ravel())[0,1]),4)
result['passed']=not result['errors'] and result['lumaCorr']>.95
print(result)
(folder/'report.json').write_text(json.dumps(result,indent=2)+'\n')
