import sys,json
from pathlib import Path
sys.path.insert(0,'tests')
from run import CLOCK, Walk,sync_playwright
from types import SimpleNamespace
root=Path('../..')
url='https://builtbymagnus.com/stillworld/STILLWORLD-First-Light.html'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 pg=b.new_page(viewport=dict(width=960,height=540))
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script(CLOCK)
 r=pg.goto(url)
 pg.wait_for_function("!!window.sliceReady",polling=50,timeout=110000)
 g=Walk(pg,SimpleNamespace(paced=None,bypass=True),None)
 g.wait(4);g.start_story();g.film('ridge',[])
 for _ in range(75):
    if g.stage!='ridge' or g.s['transition']:break
    g.tap('e',3)
 g.enter('coast')
 assert g.s['travel']['mode']=='foot'
 pg.screenshot(path=root/'work/contact/public-game.png')
 g.tap('h');g.tap('r');g.enter('title');g.tap();g.enter('coast')
 assert g.s['travel']['mode']=='foot' and not errors,errors
 print('Public game, fresh start and Continue on tileset world verified',url)
