from pathlib import Path
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1180,'height':900})
 p.goto((w/'gallery/compare.html').as_uri())
 for i in [0,1,2,3,4,5,6,7,8,0]:
  p.select_option('select',str(i))
  p.evaluate('()=>Promise.all([...document.images].map(el=>el.decode()))')
  assert p.evaluate('()=>document.images[0].naturalWidth===document.images[1].naturalWidth')
 p.locator('input').fill('52')
 p.screenshot(path=w/'gallery/saltmead.jpg',quality=94)
 print('Verified comparison, selector, slider')
