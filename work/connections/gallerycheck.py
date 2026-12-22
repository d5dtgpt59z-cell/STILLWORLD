from pathlib import Path
from playwright.sync_api import sync_playwright
import json
w=Path(__file__).resolve().parent
target=w.parents[1]/'narrative'/'Connected-world.html'
result={}
with sync_playwright() as driver:
 b=driver.chromium.launch()
 for width,height in [(1400,900),(393,852)]:
  p=b.new_page(viewport={'width':width,'height':height},offline=True)
  errs=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.goto(target.as_uri(),wait_until='domcontentloaded')
  info=p.evaluate("""async ()=>{const imgs=[...document.querySelectorAll('figure img')];for(const i of imgs)i.loading='eager';await Promise.all(imgs.map(i=>i.decode()));return {images:imgs.length,overflow:document.body.scrollWidth>innerWidth,sections:document.querySelectorAll('section').length}}""")
  assert not info['overflow'] and info['sections']==8
  p.screenshot(path=w/f'qa/gallery{width}.jpg',quality=88)
  p.locator('.frame').first.click()
  p.keyboard.press('ArrowRight')
  assert p.locator('dialog span').inner_text().startswith('2 /')
  p.keyboard.press('Escape')
  assert not p.locator('dialog').is_visible()
  p.locator('nav a[href="#morning"]').click()
  p.locator('.frame').last.click()
  assert 'Breakfast' in p.locator('dialog span').inner_text()
  assert not errs,errs
  result[width]=info
  p.close()
 b.close()
(w/'qa/gallery.json').write_text(json.dumps(result,indent=2))
print(result)
