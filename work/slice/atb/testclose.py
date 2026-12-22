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
  key=p.keyboard.press
  def shot(name):
    if browser.name=='chromium':p.screenshot(path=here/(name+'-z2.png'))
  def tick(n=0,stop=False):return ev(f'tick({n},{json.dumps(stop)})')
  def hold(k,n):
    p.keyboard.down(k);s=tick(n);p.keyboard.up(k);return s
  def start(id,clear=False):return ev(f"begin('{id}',{json.dumps(clear)})")
  def ready():return tick(240,True)
  def approach(id):
    if id=='mine':hold('KeyD',27)
    s=hold('KeyW',60)
    assert s['state']=='command' and not s['keys'] and s['actor']==0,s
    key('KeyQ');key('KeyR')
    assert s['state']==tick(100)['state'] and s['clock']==tick()['clock']
    shot(id+'-menu')
  def victory(id):
    entered=[]
    for j in range(80):
      s=ready()
      entered.append(s['phase'])
      if s['state']=='win':break
      assert s['state']=='command',s
      i=s['actor']
      if (s['intent']=='toll' and i and not s['disabled'][2]):key('Digit3')
      elif not s['disabled'][1]:key('Digit2')
      else:key('Digit1')
      if tick()['state']=='target':key('KeyE')
      assert tick()['state']=='action'
      key('KeyH');st=tick()
      assert tick(40)==st and st['state']=='paused'
      key('KeyH')
    assert min(s['party'])>0 and s['state']=='win',s
    if id=='bridge':assert s['best']==243 and max(entered)==2
    tick(28);shot(id+'-win');key('KeyR');key('KeyQ');assert tick()['state']=='win'
    key('KeyE');s=tick()
    assert s['field']['cleared'] and s['state']=='field' and s['saved']==[{'cleared':True}]
    shot(id+'-clear')
  def leave(id,clear=False):
    if id=='bridge':
      if not clear:hold('KeyA',13)
      s=hold('KeyW',80)
    elif clear:
      hold('KeyW',28);hold('KeyA',25);s=hold('KeyW',11)
    else:
      hold('KeyA',33);hold('KeyW',53);hold('KeyD',33);s=hold('KeyW',14)
    assert s['state']=='exit' and s['done']==[{'won':clear}] and s['keys']==[],s
    assert tick(20)['done']==s['done']
  ev('api.zoom=2')
  for id in ['bridge','mine']:
    start(id);key('KeyQ');key('KeyR');key('KeyE');s=tick()
    assert s['id']==id and s['state']=='field'
    shot(id+'-field')
    if id=='bridge':
      assert hold('KeyW',19)['field']['alert']=='keeper'
      shot(id+'-alert')
      assert hold('KeyS',19)['field']['alert']==None
    leave(id)
    start(id,True);leave(id,True)
    start(id);approach(id)
    if id=='mine':
      key('Digit1');key('KeyD');assert tick()['foe']==1
      shot(id+'-target')
      key('KeyX');assert tick()['state']=='command'
      for k in ['Digit1','Digit2','Digit1']:
        key(k)
        if tick()['foe']==0:key('KeyD')
        key('KeyE');s=ready()
      assert s['enemies']==[490,0]
    victory(id);leave(id,True)
    start(id);approach(id)
    key('KeyT');key('Digit1')
    if tick()['state']=='target':key('KeyE')
    assert tick(4000)['state']=='loss'
    shot(id+'-loss')
    key('KeyR');assert tick()['state']=='command'
    key('Digit1')
    if tick()['state']=='target':key('KeyE')
    assert tick(4000)['state']=='loss'
    key('KeyQ');s=tick()
    assert s['state']=='field' and not s['field']['cleared'] and not s['saved']
    key('KeyT')
    ev('api.reduced=true');leave(id)
    ev('api.reduced=false')
  assert not errors,errors
  b.close();print(browser.name, 'passed',flush=True)
with sync_playwright() as pw:
 for browser in [pw.chromium,pw.webkit,pw.firefox]:play(browser)
