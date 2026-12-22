from playwright.sync_api import sync_playwright
from pathlib import Path
import os
f=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print("ERROR",e))
 p.add_init_script("""let cb,tn=0;window.requestAnimationFrame=fn=>cb=fn; window.test=(n)=>{for(let k=0;k<n;k++) cb(tn+=1000/60);return combatState()}""")
 p.goto(Path('outputs/STILLWORLD-Battle-System.html').resolve().as_uri())
 p.wait_for_function("window.combatReady",polling=50,timeout=3000)
 def t(n=1):return p.evaluate("n=>test(n)",n)
 def snap(n):
  a=t(0);print(n,a['state'],a['actor'],a['enemies'],a['intent'],a['foe'])
  p.screenshot(path=f/(n+'.png'))
 def next_turn():
  for j in range(200):
   if t(3)['state'] in ['command','target','win','loss']:return
 key=p.keyboard.press
 t(2);snap('bridge-f');p.keyboard.down('KeyW');t(132);p.keyboard.up('KeyW');t(15);snap('bridge-b')
 key('KeyH');snap('guide');key('KeyH')
 for i in range(3):
  key('Digit2');t(24);snap('move'+str(i));next_turn();snap('turn'+str(i))
 key('KeyH');key('KeyQ');key('KeyQ');t(2);snap('mine-f')
 key('KeyH');snap('guide-f');key('KeyE');t(4);snap('mine-b')
 key('Digit1');snap('mine-aim0');key('KeyD');snap('mine-aim1');key('KeyE');next_turn()
 key('Digit2');snap('mine-aim2');key('KeyE');next_turn();key('Digit1');key('KeyE');t(33);snap('mine-ko');next_turn();snap('mine-solo')
 b.close()
