from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={'width':1040,'height':720})
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto(Path('../STILLWORLD-Broken-Bell.html').resolve().as_uri())
 page.wait_for_function('!!document.querySelector("button").onclick')
 page.locator('#slow').click()
 page.wait_for_function('document.querySelector("input").value==580')
 page.locator('#play').click()
 page.wait_for_function('document.querySelector("input").value==580')
 page.evaluate("draw(255)")
 page.screenshot(path='../../work/chase/proof.png')
 assert not errors,errors
