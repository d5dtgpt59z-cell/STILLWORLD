from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch()
 for screen,ww,hh in [('desk',1536,864)]:
  g=b.new_page(viewport={'width':ww,'height':hh})
  g.on("pageerror",lambda e:print('ERROR',e))
  g.goto((Path('../outputs/STILLWORLD.html').resolve()).as_uri())
  g.wait_for_selector('[data-scene]')
  for k in range(19):
   name=g.locator('main').get_attribute('data-scene')
   if name=='ink':g.wait_for_timeout(2250)
   if name=='stranger' or name=='end':g.wait_for_timeout(700)
   if name in sys.argv or len(sys.argv)==1:
    g.screenshot(path='output/playwright/'+screen+'-'+name+'.png')
   if name=='end' or sys.argv[1:]==['ridge']:break
   g.keyboard.press('Enter')
  g.close()
 b.close()
