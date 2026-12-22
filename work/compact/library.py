import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
out=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(offline=True,viewport={'width':1320,'height':830})
 errs=[]
 p.on('pageerror',lambda err:errs.append(str(err)[:150]))
 p.goto((root/'notes/Tiles.html').as_uri())
 p.wait_for_function("document.querySelector('#title').textContent==='Lighthouse'")
 p.wait_for_function("Array.from(document.querySelectorAll('canvas[data-key]')).slice(0,9).every(c=>c.dataset.ready)")
 p.screenshot(path=out/(sys.argv[2]+'.jpg'),quality=93)
 p.get_by_role('button',name='Archive',exact=True).click()
 p.locator('button[data-key="gateLate.blue-door"]').click()
 p.locator('#grid').check()
 p.wait_for_function("document.getElementById('snippet').textContent.includes('gateLate.blue-door')")
 p.get_by_role('button',name='All',exact=True).click()
 p.locator('#search').fill('compass')
 p.wait_for_function("document.getElementById('snippet').textContent.includes('compass-rose')")
 assert not errs,errs
 print(root,p.locator('#readout').inner_text(),p.locator('#snippet').inner_text())
 if sys.argv[2]=='kit':
  p.goto((root/'index.html').as_uri())
  p.wait_for_function('!!window.sliceReady')
  print(p.evaluate("sliceState().stage"))
  p.keyboard.press('KeyE')
  p.wait_for_function("sliceState().stage==='ridge'")
  assert not errs,errs
  print('Offline edition booted')
 b.close()
