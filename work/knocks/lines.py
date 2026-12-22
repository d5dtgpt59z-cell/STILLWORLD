from playwright.sync_api import sync_playwright
from pathlib import Path
import json
w=Path(__file__).parent.resolve()
with sync_playwright() as a:
 b=a.chromium.launch();p=b.new_page();p.goto((w/'stage.html').as_uri());p.wait_for_function('!!window.sliceReady')
 lines=p.evaluate('()=>Object.fromEntries(Object.entries(Reels).map(([k,r])=>[k,r.captions]))')
 with (w/'script.txt').open('w') as f:
  for i,(key,start,n,name) in enumerate(json.loads((w/'shots.json').read_text())):
   for v in lines[key] or []:
    if start<=v[0]<start+n:print(i,key,v[2],v[3].replace('\n',' '),file=f)
 b.close()
