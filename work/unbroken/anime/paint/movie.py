from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64
d=Path(__file__).parent
mode=sys.argv[1]
(d/mode).mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':2400,'height':1200})
 p.on('pageerror',lambda e: print(e,flush=True))
 p.goto((d/'proof-motion.html').as_uri())
 p.evaluate('build()')
 for i,t in enumerate([0,.88,1.45,2.08,2.76,3.42,4.12,4.6,4.83,5.15,5.41,5.96] if mode=='check' else [i/24 for i in range(144)]):
  p.evaluate("t=>frame(t)",t)
  p.screenshot(path=d/mode/('%03d.jpg'%i),quality=98)
 b.close()
