from playwright.sync_api import sync_playwright
from pathlib import Path
w=Path(__file__).parent/'qa'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1116,'height':850})
 p.goto((w/'review.html').resolve().as_uri())
 assert p.evaluate('[...document.images].filter(i=>i.naturalWidth===960).length')==9
 p.locator('section').screenshot(path=w/'clock-check.png')
 p.screenshot(path=w/'review.png',full_page=True)
 b.close()
