from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
w=Path(__file__).resolve().parent
url=sys.argv[1]
label='local' if '127.0' in url else 'live'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--disable-audio-output'])
 for width,height in [(1440,900),(390,844)]:
  page=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 and '/stillworld/' in r.url else None)
  page.goto(url,wait_until='domcontentloaded',timeout=90000)
  page.wait_for_selector('.sheets img',state='attached')
  page.evaluate('''async()=>{await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}));await document.fonts.ready}''')
  page.wait_for_timeout(500)
  page.screenshot(path=w/f'qa/{label}{width}.jpg',quality=85,full_page=True)
  print(width,page.evaluate('[document.body.scrollWidth,innerWidth]'),errors,flush=True)
  assert page.evaluate('document.body.scrollWidth<=innerWidth')
  for selector in ['#tabs > button','#crew button','.sheets button','#posters button']:
   for item in page.locator(selector).all():
    item.click(timeout=5000)
    if selector.startswith('#tabs'):page.evaluate('document.querySelector("#shot").decode()')
    elif selector.startswith('#crew'):page.evaluate('document.querySelector("#portrait").decode()')
    else:
     page.evaluate('document.querySelector("#media img").decode()')
     page.keyboard.press('Escape')
  page.locator('[data-clip=light]').click()
  page.wait_for_function('document.querySelector("video").readyState>=2',timeout=35000)
  page.keyboard.press('Escape')
  print('media',width,errors,flush=True)
  assert not errors
  if width>1000:
   page.locator('#home .btn.gold').click()
   page.wait_for_function('!!window.sliceReady',timeout=120000)
   print('Player',page.evaluate("sliceState().stage"),errors,flush=True)
   page.screenshot(path=w/f'qa/{label}player.jpg')
   assert not errors
  page.close()
 b.close()
