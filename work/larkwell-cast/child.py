from pathlib import Path
import sys,json
sys.path.insert(0,str(Path.cwd()/'tests'))
from run import CLOCK
from playwright.sync_api import sync_playwright
w=Path(__file__).parent
out=w/'qa'
src=w/'candidate.html'
def check(p,reduced):
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('Error',str(e)[:310],flush=True)))
 p.add_init_script(CLOCK)
 p.goto(src.resolve().as_uri());p.wait_for_function("!!window.sliceReady",polling=50)
 def wait(n=3):
  s=p.evaluate('__walkSlice([%d,[],false])[1]'%n)
  assert not errors,errors
  return s
 def tap(k='e'):p.keyboard.press(k);return wait()
 def shot(k):p.screenshot(path=out/(k+('-reduced' if reduced else '')+'.png'),timeout=5000)
 def go(x):
  q=wait()['detail'];d=x-q['x'];key='d' if d>0 else 'a';p.keyboard.down('Shift');p.keyboard.down(key)
  s=wait(round(abs(d)/15.75));p.keyboard.up(key);p.keyboard.up('Shift');print(x,s['detail']['x'],s['goal'],flush=True)
 def act(f=None):
  s=tap()
  if f and not reduced:
   assert s['film']['id']==f,s['mode'];tap('h');assert wait()['mode']=='paused';tap('h');wait(32);shot(f);s=tap('Space') if f=='home_kettle' else wait(270)
  assert s['line'],s['goal'];tap()
 wait(45)
 btn=p.locator('#skipFilm')
 assert not btn.is_visible()
 if not reduced:
  tap('o');wait(15);assert btn.is_visible();tap('x');assert not btn.is_visible()
 tap();s=wait(25);assert s['film']['id']=='severance';wait(20);shot('war');tap('h');assert wait()['mode']=='paused';assert not btn.is_visible();tap('h');assert btn.is_visible()
 if reduced:tap('Space')
 else:
  box=btn.bounding_box();p.mouse.click(box['x']+12,box['y']+12)
 assert wait()['mode']=='childhood' and not btn.is_visible();shot('begin')
 act('home_kettle');go(490);shot('fenn');act();go(650);shot('bryn');act()
 p.keyboard.down('Shift');p.keyboard.down('d')
 for i in range(1,26):
  s=wait(1)
  if not reduced and i in (2,3,6,9,12,15,19,21,22,25):shot('cross'+str(i))
 p.keyboard.up('d');p.keyboard.up('Shift')
 assert s['detail']['won']
 shot('race');act();wait(35);shot('arrival');go(1210)
 for _ in range(7):tap('s')
 act('home_tower');p.reload();p.wait_for_function('!!window.sliceReady',polling=50);wait(45);tap();s=wait(25)
 assert s['detail']['step']==5,s['mode']
 go(978);shot('back');go(205);tap();s=tap()
 if not reduced:
  assert s['film']['id']=='home_boots';s=wait(272);assert s['film']['id']=='ridge'
 else:assert s['mode']=='ridge'
 print('childhood complete',reduced,flush=True)
 return errors
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for reduced in (False,True):
  p=b.new_page(viewport={'width':960,'height':540},reduced_motion='reduce' if reduced else 'no-preference')
  check(p,reduced);p.close()

import hashlib
(out/'passed').write_text(hashlib.sha256(src.read_bytes()).hexdigest())
