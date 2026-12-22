import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('outputs/STILLWORLD-The-Tide-Room')
sys.path.insert(0,str(root/'production'))
import check
out=Path('work/tide/extras')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script(check.CLOCK)
 p.goto(root.with_suffix('.html').resolve().as_uri())
 p.wait_for_function("window.tideReady===true",polling=50)
 kb=p.keyboard
 def tick(n=1):return p.evaluate('n=>tickRoom(n)',n)
 def shot(name):p.screenshot(path=out/(name+'.png'))
 def move(ax,value):
  d=value-tick(0)[ax]
  if abs(d)<2.5:return
  k=('KeyD' if d>0 else 'KeyA') if ax=='x' else ('KeyS' if d>0 else 'KeyW')
  kb.down(k);tick(round(abs(d)/5.3));kb.up(k);tick()
 def close():
  while tick(0)['mode']=='dialogue':
   kb.press('KeyE');tick()
  tick(36)
 tick();kb.press('KeyH');tick();shot('help');kb.press('KeyH');tick()
 for id,x,y in [('fire',115,382),('chart',399,349),('stairs',575,568),('sable',677,400),('well',980,438),('book',550,351),('bell',830,323),('side',855,362)]:
  move('y',440);move('x',x);move('y',y);s=tick(21);print(id,s['x'],s['y'],s['near']);shot(id+'-prompt')
  kb.press('KeyE');s=tick(4)
  if id in ['bell','side']:
   shot(id+'-grip');tick(3);shot(id+'-pull');tick(3);shot(id+'-swing');tick(93);close()
  else:
   tick(32);shot(id);kb.press('KeyE');tick(23);shot(id+'2');close()
 b.close()
