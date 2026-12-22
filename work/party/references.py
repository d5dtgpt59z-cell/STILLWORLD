from pathlib import Path
from playwright.sync_api import sync_playwright
import json
db=json.loads(Path('source/manifest.json').read_text())
Path('references').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':2048,'height':1536})
 for i,actor in enumerate(db['actors']):
  page.goto(Path('reference.html').resolve().as_uri())
  page.evaluate('args=>setup(...args)',[db,i])
  assert page.evaluate("()=>document.images.length===29 && document.querySelector('footer').getBoundingClientRect().bottom<1536")
  page.screenshot(path='references/'+actor['name']+'.png')
 b.close()
