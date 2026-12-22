from pathlib import Path
import json,base64,sys
from playwright.sync_api import sync_playwright
scratch=Path(__file__).parent.resolve()
source=Path('outputs/STILLWORLD-The-Tide-Room.html').resolve()
prefix=sys.argv[1] if len(sys.argv)>1 else 'one'
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 p=browser.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print('Error',e))
 p.add_init_script('''let queue=[],nextT=0;window.requestAnimationFrame=fn=>queue.push(fn);window.reviewStep=frames=>{for(let i=0;i<frames;i++){let f=queue;queue=[];for(let x of f)x(nextT);nextT+=1000/60};return window.tideState()};''')
 def step(n=1): return p.evaluate('n=>window.reviewStep(n)',n)
 def start():
  p.goto(source.as_uri())
  p.wait_for_function('window.tideReady === true',polling=30,timeout=3000)
  step(2)
 def snap(name):
  s=step(0)
  print(name,round(s['x'],1),round(s['y'],1),s['dir'],s['mode'],s['near'])
  (scratch/(prefix+'-'+name+'.png')).write_bytes(base64.b64decode(p.evaluate("document.getElementById('view').toDataURL().split(',')[1]")))
 def move(keys,n):
  for k in keys.split(): p.keyboard.down(k)
  q=step(n)
  for k in keys.split(): p.keyboard.up(k)
  return q
 def tap(k='KeyE',n=1): p.keyboard.press(k);return step(n)

 start()
 move('KeyD',71);move('KeyW',72);step(32);snap('close')
 tap('KeyE',48);snap('close-talk')
 start()
 move('KeyW',90);move('KeyD',73);step(32);snap('rear')
 tap('KeyE',48);snap('rear-talk')
 start()
 move('KeyD ShiftLeft',155);move('KeyW',80);step(32);snap('well')
 tap('KeyE',36);snap('well-talk')
 start()
 move('KeyA ShiftLeft',113);move('KeyW',89);step(32);snap('chair')
 browser.close()
