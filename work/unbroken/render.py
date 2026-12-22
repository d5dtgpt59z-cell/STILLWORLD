from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,time
w=Path(__file__).resolve().parent
mode=sys.argv[1]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=metal','--disable-background-timer-throttling'])
 pg=b.new_page()
 pg.on('pageerror',lambda e:print(str(e),flush=True))
 pg.on('console',lambda e: print(e.text[:480],flush=True) if e.type=='error' else None)
 pg.goto((w/'stage.html').as_uri()+'?w='+('800' if mode=='qa' else '1920'))
 start=time.time()
 times=[0,3,5,7.8,9,10.5,11.8,12.6,13.3,13.9,14.8,15.6,16.2,16.85,17.7,18.8,19.5,20.12,21.3,22.5,24,26,27.65,29.2,31,34] if mode=='qa' else [i/30 for i in range(1050)]
 for i,t in enumerate(times):
  data=pg.evaluate("t=>{frame(t);return document.querySelector('canvas').toDataURL('image/jpeg',.965).split(',')[1]}",t)
  (w/mode/('%04d.jpg'%i)).write_bytes(base64.b64decode(data))
  if i%60==0:print(i,round(time.time()-start,1),flush=True)
 b.close()
