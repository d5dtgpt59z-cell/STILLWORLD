from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':2400,'height':1200})
 p.goto((d/'scene.html').as_uri())
 p.evaluate('build()')
 p.screenshot(path=d/'render.png')
 b.close()
