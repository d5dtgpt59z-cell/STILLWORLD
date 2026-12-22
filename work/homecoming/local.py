from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path(__file__).parent/'qa'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1152,'height':648});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:18761/STILLWORLD')
 p.wait_for_function('!!window.sliceReady')
 p.wait_for_timeout(1400);p.keyboard.press('e')
 p.wait_for_function("sliceState().mode==='childhood'&&!sliceState().transition",timeout=10000)
 p.screenshot(path=out/'NodeTerm-Larkwell.png')
 p.keyboard.press('e')
 p.wait_for_function("sliceState().film?.id==='home_kettle'")
 p.wait_for_timeout(3400);p.screenshot(path=out/'NodeTerm-kettle.png')
 print(p.evaluate('sliceState().film'),errors)
 assert not errors
