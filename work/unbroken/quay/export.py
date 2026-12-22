from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
d=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=metal'])
 pg=b.new_page()
 pg.on('pageerror',lambda e:print(e))
 pg.goto((d/'gallery.html').as_uri())
 dest=d/'folk/maps'
 names=pg.evaluate('townsfolk.map(n=>n.name)')
 for i,name in enumerate(names):
  (dest/(name+'.obj')).write_text(pg.evaluate('i=>obj(i)',i))
  for blink in [0,1]:
   data=pg.evaluate('([id,k])=>townMap(id,k).toDataURL().split(",")[1]',[i,blink])
   (dest/(name+('-blink' if blink else '')+'.png')).write_bytes(base64.b64decode(data))
 data=pg.evaluate('sheet.toDataURL().split(",")[1]')
 (d/'../../../outputs/STILLWORLD-Townsfolk.png').write_bytes(base64.b64decode(data))
 b.close()
