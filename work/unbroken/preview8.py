from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
w=Path(__file__).resolve().parent
mode=sys.argv[1]
url='http://127.0.0.1:19687/stillworld/' if mode=='local' else 'https://builtbymagnus.com/stillworld/?v=8'
with sync_playwright() as p:
 for browser,width,height in [('chrome',1440,870),('webkit',390,844)]:
  if browser=='webkit' and mode=='live':continue
  b=p.chromium.launch(channel='chrome') if browser=='chrome' else p.webkit.launch()
  pg=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
  errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(url,wait_until='domcontentloaded',timeout=60000)
  pg.wait_for_selector('#startFilm')
  pg.evaluate("document.querySelector('h1 img').decode()")
  pg.screenshot(path=w/f'qa/{mode}{width}.jpg')
  assert pg.evaluate("document.body.scrollWidth<=innerWidth")
  pg.click('#startFilm')
  pg.wait_for_function("document.querySelector('#flight').currentTime>.25",timeout=60000)
  print(mode,width,pg.evaluate("[movie.duration,movie.videoWidth,movie.currentTime,movie.muted]"),errors,flush=True)
  assert pg.evaluate("movie.currentSrc.endsWith('cast-flight.mp4') && movie.videoWidth===1600")
  pg.keyboard.press('Escape')
  pg.wait_for_selector('#premiere',state='hidden')
  pg.click('#startFilm')
  pg.wait_for_function("movie.currentTime>.2")
  pg.evaluate('movie.currentTime=34.2')
  pg.wait_for_selector('#premiere',state='hidden',timeout=60000)
  pg.locator('#crew button').nth(1).click()
  pg.locator('#crew button').first.click()
  pg.evaluate("document.querySelector('#portrait').decode()")
  assert pg.evaluate("document.querySelector('#portrait').naturalWidth===900")
  pg.locator('#travelers').screenshot(path=w/f'qa/{mode}-crew{width}.jpg')
  pg.click('.moreFilm')
  pg.wait_for_function('document.querySelector("#media video").currentTime>0',timeout=45000)
  print('Venn, replay, ending and trailer OK',errors,flush=True)
  assert not errors
  b.close()
