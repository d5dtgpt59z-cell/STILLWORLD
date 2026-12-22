import sys
sys.path.insert(0,'tests')
from run import *
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':860,'height':484})
 page.add_init_script(CLOCK)
 page.goto(HTML.as_uri())
 page.wait_for_function('!!window.sliceReady',polling=40,timeout=30000)
 cmds='-32'
 i=0
 while cmds!='quit':
  for c in cmds.split():
   k=c.rstrip('0123456789')
   n=int(c[len(k):] or 4)
   if k!='-':page.keyboard.down(k)
   _,s,_=page.evaluate('window.__walkSlice', [n,[],False])
   if k!='-':page.keyboard.up(k)
   print(s.get('mode'), s.get('line'))
  i+=1
  page.screenshot(path=f'../../work/homefire/review/pp{i}.jpg')
  print('frame',i,flush=True)
  cmds=input()
