from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':1536,'height':900})
 page.on("pageerror",lambda err: print(err))
 page.goto(Path('../../outputs/STILLWORLD-Cast.html').resolve().as_uri())
 page.wait_for_selector("body[data-ready=true]",timeout=5000)
 page.mouse.move(0,0)
 def snap(name):page.screenshot(path='qa/screen-'+name+'.png')
 snap('cast')
 page.keyboard.press('4')
 snap('profile')
 for name in ('Turnarounds','Field','Battle'):
  page.get_by_role('button',name=name,exact=True).click()
  page.mouse.move(0,0)
  snap(name)
 page.keyboard.press('Escape')
 page.keyboard.press('Space')
 snap('battle-all')
 b.close()
