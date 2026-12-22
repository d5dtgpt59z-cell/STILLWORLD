from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
w=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in (390,1300):
  page=b.new_page(viewport={'width':width,'height':850})
  page.goto((w/'../../narrative/Reader.html').resolve().as_uri())
  assert page.locator('article').count()==111
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.fill('input','twelve sacks')
  assert page.locator('article:visible').count()==1
  if width==390:page.click('summary')
  page.click('a[href="#ch15"]')
  assert page.locator('article:visible').count()==111
  page.screenshot(path=str(w/f'qa/reader{width}.png'))
  print(width,page.url)
 b.close()
