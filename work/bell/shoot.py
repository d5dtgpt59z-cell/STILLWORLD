from pathlib import Path
import sys,base64,json
from playwright.sync_api import sync_playwright
w=Path('../../work/bell').resolve()
out=w/'contact';out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(); p=b.new_page(viewport={'width':960,'height':540})
 err=[];p.on('pageerror',lambda e:err.append(str(e)))
 p.add_init_script("""let frame,t=0;window.requestAnimationFrame=f=>{frame=f;return 1};
 window.shoot=()=>{frame(t+=1000/24);const s=sliceState();return [s.stage,s.mode,s.detail.entry,s.detail.clock,s.travel?.x,s.travel?.y,s.detail.action,document.getElementById('view').toDataURL('image/jpeg',.98).split(',')[1]]}
 localStorage.setItem('magnusoft.stillworld.minute.1',JSON.stringify({version:1,stage:'east',flags:{joined:true},seed:5,tide:{},elapsed:55,pos:null}))""")
 p.goto((w/'candidate.html').as_uri());p.wait_for_function('!!window.sliceReady',polling=50)
 p.evaluate('shoot()');p.keyboard.press('e')
 for _ in range(22):s=p.evaluate('shoot()')
 print(s[:7],err,flush=True)
 p.keyboard.down('d');fired=False;st=[]
 for i in range(156):
  s=p.evaluate('shoot()');st.append(s[:7])
  if i%12==0:print(i,s[:7],flush=True)
  if s[1]=='transition':
   assert s[3]==0
   p.keyboard.up('d')
   if not fired:
    fired=True;p.keyboard.press('h');held=p.evaluate('shoot()');assert held[1]=='paused' and held[2]==s[2]
    p.keyboard.press('h')
  if s[1]=='command' and fired:p.keyboard.press('1')
  (out/f'{i:03d}.jpg').write_bytes(base64.b64decode(s[-1]))
 print('transition',[(i,a[2]) for i,a in enumerate(st) if a[1]=='transition'],err)
 (w/'capture.json').write_text(json.dumps(st))
 assert fired and not err
