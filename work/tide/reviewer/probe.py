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
 for a,b in [(465,192),(785,390),(871,288),(563,262)]:
  p.mouse.click(a,b);s=step(32)
  assert (s['x'],s['y'],s['mode'])==(551,477,'explore')
 for k in ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']:
  s=move(k,15)
  assert (s['x'],s['y'],s['mode'])==(551,477,'explore')
 print('Mouse clicks and arrows inert')
 tap('KeyH');snap('help');tap('KeyH')
 move('KeyD KeyW',57);snap('diagonal')
 move('KeyA KeyW',38);step(12);snap('sable')
 start()
 move('KeyS',80);step(32);snap('stairs')
 move('KeyW',109);move('KeyA ShiftLeft',171);step(20);snap('fire')
 tap('KeyE',55);snap('fire-talk')
 start()
 move('KeyW',62);step(20);snap('book')
 p.mouse.click(460,200);s=step(8);assert s['mode']=='explore'
 tap('KeyE',103)
 p.mouse.click(440,440);s=step(1);assert s['mode']=='dialogue' and s['page']==0
 print('Clicks inert near book and in conversation')
 for i in range(5): tap('Space',103)
 move('KeyS',27);move('KeyD ShiftLeft',89);move('KeyW',90);step(25);snap('bellnear')
 tap('KeyE',14);snap('bellpull');step(8);snap('bellpull2')
 browser.close()
