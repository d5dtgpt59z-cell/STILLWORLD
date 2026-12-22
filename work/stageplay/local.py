from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(__file__).parent/'qa'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1152,'height':648});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:18761/STILLWORLD')
 p.wait_for_function('!!window.sliceReady')
 p.wait_for_timeout(1200);p.keyboard.press('e')
 p.wait_for_function("sliceState().film?.id==='severance'&&sliceState().film.voiced",timeout=13000)
 p.wait_for_timeout(1720);p.screenshot(path=out/'NodeTerm-war.png')
 print(p.evaluate('sliceState().film'),flush=True)
 p.keyboard.press('h');p.wait_for_timeout(300);assert p.evaluate("sliceState().mode==='paused'")
 p.keyboard.press('h');p.wait_for_timeout(200);p.keyboard.press('x')
 p.wait_for_function("sliceState().mode==='childhood'")
 p.screenshot(path=out/'NodeTerm-childhood.png')
 p.keyboard.press('e')
 p.wait_for_function("sliceState().film?.id==='home_kettle'&&sliceState().film.voiced")
 print(p.evaluate('sliceState().film'),errors)
 assert not errors
 p.locator('#skipFilm').click()
 p.wait_for_function("sliceState().mode==='childhood'")
 p.keyboard.press('e')
 def walk(x):
  p.keyboard.down('Shift')
  p.keyboard.down('d')
  p.wait_for_function("sliceState().detail.x>="+str(x),timeout=6000)
  p.keyboard.up('d')
  p.keyboard.up('Shift')
  p.wait_for_timeout(140)
 walk(478)
 p.keyboard.press('e')
 p.screenshot(path=out/'local-fenn.png')
 p.keyboard.press('e')
 walk(640)
 p.screenshot(path=out/'local-bridge.png')
 print(p.evaluate('sliceState().goal'),errors)
 assert not errors and 'Bryn' in p.evaluate('sliceState().goal')
