from playwright.sync_api import sync_playwright
from pathlib import Path
n=Path(__file__).resolve().parents[2]/'narrative'
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in (390,1300):
  page=b.new_page(viewport={'width':width,'height':830})
  for name in ['Characters','Visual-continuity']:
   page.goto((n/(name+'.html')).as_uri())
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
   if name=='Characters':
    assert page.locator('article').count()==72
    page.fill('input','attendance' if False else 'wobble')
    assert page.locator('article:visible').count()==1
    if width==390:page.click('summary')
    page.click('a[href="#ch8"]')
    assert page.locator('article:visible').count()==72
   else:assert page.evaluate('document.images.length===18 && [...document.images].every(i=>i.naturalWidth>0)')
   print(width,name)
 b.close()
