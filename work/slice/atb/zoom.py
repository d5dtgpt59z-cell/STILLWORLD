from pathlib import Path
from playwright.sync_api import sync_playwright
import json
here=Path(__file__).parent.resolve()
def play(browser):
  b=browser.launch()
  errors=[]
  p=b.new_page(viewport={'width':960,'height':540})
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((here/'probe.html').as_uri())
  p.wait_for_function('window.ready')
  ev=p.evaluate
  def tick(n=0):return ev(f'tick({n})')
  def shot(name):
    s=tick();cam=s['field']['camera'];z=cam['z'];x=s['field']['x']*z-cam['x'];y=s['field']['y']*z-cam['y']
    print(name,'%.2fx at (%d, %d)'%(z,x,y),s['field']['alert'])
    if browser.name=='chromium':p.screenshot(path=here/(name+'.png'))
  def hold(k,n):
    p.keyboard.down(k);s=tick(n);p.keyboard.up(k);return s
  def start(id,clear=False):return ev(f"begin('{id}',{json.dumps(clear)})")
  for zoom in [0,1,2]:
    ev(f'api.zoom={zoom}')
    for id in ['bridge','mine']:
      n=id+str(zoom)
      start(id);tick(2);shot(n+'-spawn')
      if id=='mine':hold('KeyD',27);shot(n+'-east')
      hold('KeyW',18);shot(n+'-alert')
      hold('KeyW',6);shot(n+'-combat')
      if id=='bridge':hold('KeyW',2);shot(n+'-near')
      tick(40);shot(n+'-standing')
      start(id)
      if id=='bridge':hold('KeyA',13);hold('KeyW',38)
      else:hold('KeyA',33);hold('KeyW',34)
      shot(n+'-detour')
      hold('KeyW',19);shot(n+'-north')
      if id=='mine':hold('KeyD',33);shot(n+'-turn');hold('KeyW',16)
      else:hold('KeyW',30)
      shot(n+'-out')
      start(id,True);tick(4);shot(n+'-clear')
  assert not errors,errors
  b.close();print(browser.name, 'passed',flush=True)
with sync_playwright() as pw:play(pw.chromium)
