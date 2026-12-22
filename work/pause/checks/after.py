from crossing import Crossing, CLOCK, sync_playwright
from pathlib import Path
from types import SimpleNamespace
import sys, json

out=Path('../../work/pause/checks/after')
out.mkdir(parents=True,exist_ok=True)
class After(Crossing):
 def shot(self,name):
    if name not in ('lineup','arrival','gears','load','supper','home','pip','ending','horn','after-map','street','lane'):
        return
    is_paused=self.mode=='paused'
    mode=self.mode
    if not is_paused:
        self.tap('h')
    self.wait(12)
    self.check(self.mode=='paused','failed '+name)
    state=self.s.get('pause')
    self.page.screenshot(path=out/(name+'.png'))
    if self.s['flags'].get('broken') and state:
        self.check('party' not in state['items'],'party remains after destruction')
    if name=='pip':
        self.tap('j',10)
        self.page.screenshot(path=out/'notes.png')
        self.check(self.s['tab']==2,'no notes after destruction')
    if not is_paused:
        self.tap('h',0)
        self.check(self.mode==mode,'resume '+name)
    print('Paused',name,state and state.get('page'),self.s['goal'],flush=True)

with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':960,'height':540})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script(CLOCK)
 t=After(p,SimpleNamespace(chapter=7,html=Path(sys.argv[1]),paced=False,alternate=True,all=False),None)
 p.goto(t.opts.html.resolve().as_uri(),timeout=90000)
 p.wait_for_function("window.sliceReady",polling=80,timeout=90000)
 t.wait(4)
 t.arrival(7)
 t.spire()
 t.wait(14)
 t.shot('ending')
 assert not errors,errors
 (out/'result.json').write_text(json.dumps({'passed':True,'visits':t.visits,'errors':errors,'done':t.mode=='complete','broken':t.s['flags'].get('broken')},indent=2))
 b.close()
