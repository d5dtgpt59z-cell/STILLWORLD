from pathlib import Path
from playwright.sync_api import sync_playwright
import json
here=Path(__file__).parent.resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':960,'height':540})
 p.goto((here/'probe.html').as_uri())
 p.wait_for_function('window.ready')
 ev=p.evaluate
 for id in ['bridge','mine']:
  for zoom in [0,1,2]:
   for sprint in [False,True]:
    for side in [0,1]:
     def drive(keys,n):
      for k in keys:p.keyboard.down(k)
      for _ in range(n):
       s=ev('tick(1)')
       if s['state']!='field':break
       f=s['field'];cam=f['camera'];z=cam['z'];x=f['x']*z-cam['x'];y=f['y']*z-cam['y']
       assert 0<=cam['x']<=round(960*z-960) and 0<=cam['y']<=round(540*z-540),cam
       assert 0<=x<=960 and 0<=y<=540,(x,y,f)
       if f['alert']:
        enemy=next(e for e in f['enemies'] if e['key']==f['alert'])
        ex=enemy['x']*z-cam['x'];ey=enemy['y']*z-cam['y']
        assert 50<ex<910 and 70<ey<540,(ex,ey)
      for k in keys:p.keyboard.up(k)
     ev(f'api.zoom={zoom};begin("{id}",false)')
     if sprint:p.keyboard.down('ShiftLeft')
     if id=='bridge' and side:drive(['KeyA'],7 if sprint else 13)
     if id=='mine':drive(['KeyA' if side else 'KeyD'],(18 if sprint else 33) if side else (15 if sprint else 27))
     drive(['KeyW'],(30 if sprint else 53) if id=='mine' and side else 90)
     if sprint:p.keyboard.up('ShiftLeft')
     if side and id=='mine':
      drive(['KeyD'],33)
      drive(['KeyW'],16)
     if side:assert ev('tick().state')=='exit'
     else:assert ev('tick(30).state')=='command'
     print(id,zoom,sprint,side,'OK')
  ev(f'api.zoom=1;begin("{id}",true)')
  ev('api.zoom=2')
  samples=ev('[...Array(10)].map(()=>tick(1).field.camera.z)')
  assert samples==sorted(samples) and samples[-1]==1.65,samples
  ev('api.zoom=0')
  samples=ev('[...Array(10)].map(()=>tick(1).field.camera.z)')
  assert samples==sorted(samples,reverse=True) and samples[-1]==1,samples
  print(id,'smooth camera checks OK')
 b.close()
