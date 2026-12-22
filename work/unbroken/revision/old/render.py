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
 times=[0,1.7,3,4,5.4,6.3,7.7,9,11,13,14.5,15.5,16.9,17.7,18.6,19.1,19.8,20.5,22,23.3,25] if mode=='qa' else [i/30 for i in range(780)]
 for i,t in enumerate(times):
  data=pg.evaluate("t=>{frame(t);return document.querySelector('canvas').toDataURL('image/jpeg',.965).split(',')[1]}",t)
  (w/mode/('%04d.jpg'%i)).write_bytes(base64.b64decode(data))
  if i%60==0:print(i,round(time.time()-start,1),flush=True)
 b.close()
