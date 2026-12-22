from pathlib import Path
from playwright.sync_api import sync_playwright
import json
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 for engine in [pw.webkit,pw.firefox]:
  b=engine.launch()
  page=b.new_page(viewport={'width':1280,'height':768})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto("http://127.0.0.1:19684/",wait_until='domcontentloaded')
  page.locator('[data-print="ascent"]').first.click()
  page.evaluate('document.querySelector("#media img").decode()')
  page.locator('button.close').click()
  page.locator('#home a.gold').click()
  page.wait_for_function('window.sliceReady===true',timeout=90000)
  print(engine.name,page.evaluate("sliceState().mode"),errors,flush=True)
  page.keyboard.press('Enter')
  page.wait_for_timeout(1300)
  print(page.evaluate("sliceState().stage"),errors,flush=True)
  b.close()
