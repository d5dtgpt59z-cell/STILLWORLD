from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':2400,'height':1350})
 p.goto((d/'Harbor.svg').as_uri())
 p.screenshot(path=d/'Harbor.png')
 b.close()
