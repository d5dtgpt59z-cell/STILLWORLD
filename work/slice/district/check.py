from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys
dest=Path(__file__).resolve().parent
ROUTES={'coast':'a98 wa7 a44 ! a49 !','east':'s30 as40 s12 sd15 d38 sd13 d38 sd10 d48 ! w19 aw23 w62 d39 sd13 d75 !','north':'a78 aw13 a40 w36 ! w24 aw19 a18 !'}
with sync_playwright() as pw:
 for name in (sys.argv[1:] or ['chromium','webkit','firefox']):
  browser=getattr(pw,name).launch()
  p=browser.new_page(viewport={'width':960,'height':540})
  errs=[]
  p.on('pageerror',lambda err:errs.append(str(err)))
  p.goto((dest/'sim.html').as_uri())
  p.wait_for_function('window.ready')
  for id,r in ROUTES.items():
   for z in [1,2,0]:
    def shot(label):
     if name=='chromium':p.screenshot(path=dest/f'{id}-{z}-{label}.png')
    p.evaluate('([id,z])=>begin(id,z)',[id,z]);s=p.evaluate('render()')
    shot('spawn')
    step=0
    for n,part in enumerate(r.split()):
     if part=='!':
      assert s['near']==['stop','end'][step],s
      step+=1
      shot('stop'+str(step));p.keyboard.press('KeyE')
      s=p.evaluate('render()')
      continue
     ks,t=re.fullmatch('([wasd]+)([0-9]+)',part).groups()
     for k in ks:p.keyboard.down(k)
     s=p.evaluate('move('+t+')')
     for k in ks:p.keyboard.up(k)
     if z==1:shot(part)
    assert s['done']
  print(name,'9 passed',errs,flush=True)
  assert not errs
  browser.close()
