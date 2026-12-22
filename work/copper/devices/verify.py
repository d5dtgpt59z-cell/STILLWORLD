from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,hashlib
d=Path('../../work/copper/devices').resolve()
report=[]
with sync_playwright() as pw:
 for engine in ('chromium','webkit','firefox'):
  browser=getattr(pw,engine).launch()
  for reduced in (True,False):
   page=browser.new_page(viewport=dict(width=960,height=540),reduced_motion='reduce' if reduced else 'no-preference')
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   def check(state):
    r=page.evaluate('dev.state()')
    assert r and {k:r[k] for k in state}==state,(state,r)
   def draw():
    page.evaluate('dev.tick(0.5);dev.draw()')
   def press(seq):
    for k in seq:page.keyboard.press(k)
    draw()
   def load(old=None):
    page.goto((d/'test.html').as_uri())
    page.evaluate('ready')
    page.evaluate('old=>Object.assign(work,old)',old or {})
    page.evaluate('''api.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        make();window.addEventListener('keydown',e=>{dev.key(e.code);dev.tick(.043);dev.draw()})''')
    assert page.evaluate('api.reduced')==reduced
   def opened(kind):
    page.evaluate('kind=>dev.open(kind)',kind)
    draw()
   load()
   opened('pump')
   press('e')
   assert page.evaluate('dev.state().msg')
   press('www')
   check(dict(kind='pump',work=[5,6,1],cursor=0))
   press('x')
   assert page.evaluate('dev.state()')==None
   load(page.evaluate('work'))
   opened('pump')
   check(dict(kind='pump',work=[5,6,1],cursor=0))
   press('wdwww')
   check(dict(work=[4,4,4],cursor=1))
   if reduced:
    before=page.screenshot()
    page.evaluate('dev.tick(1);dev.draw()')
    assert before==page.screenshot(),'Reduced motion pump moved'
   press('e')
   assert page.evaluate('events.at(-1)')==['pump']
   opened('rail');press('we')
   assert page.evaluate('dev.state().msg')
   press('ds')
   check(dict(kind='rail',work=[-1,1,0],cursor=1))
   load(page.evaluate('work'))
   opened('rail')
   check(dict(kind='rail',work=[-1,1,0],cursor=1))
   press('dw')
   check(dict(kind='rail',route='trestle'))
   if reduced:
    before=page.screenshot()
    page.evaluate('dev.tick(1);dev.draw()')
    assert before==page.screenshot(),'Reduced motion rail moved'
   press('e')
   assert page.evaluate('events.at(-1)')==['rail','trestle']
   opened('rail');press('se')
   assert page.evaluate('events.at(-1)')==['rail','seam']
   page.evaluate('dev.open("rail",true)')
   press('we')
   assert 'Bridge out' in page.evaluate('dev.state().msg')
   if not reduced and engine=='chromium':page.screenshot(path=d/'bridge-out.png')
   press('se')
   assert page.evaluate('events.at(-1)')==['rail','seam']
   opened('rail');press('r');check(dict(work=[1,-1,0],cursor=0))
   opened('pump');press('r');check(dict(work=[8,3,1],cursor=0))
   page.close()
   assert not errors,errors
   report.append(dict(browser=engine,reduced=reduced,exits=['pump','trestle','seam'],reloads=2,errors=errors,passed=True))
   print(report[-1],flush=True)
  browser.close()
(d/'checks.json').write_text(json.dumps(dict(sha256=hashlib.sha256(Path('copper/devices.js').read_bytes()).hexdigest(),tests=report),indent=2))
