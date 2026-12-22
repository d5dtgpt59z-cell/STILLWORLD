from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch()
 pg=b.new_page(viewport={'width':1440,'height':810})
 pg.on('pageerror',lambda error:print(error))
 pg.goto(Path('../outputs/STILLWORLD-The-Bell-Keeper.html').resolve().as_uri())
 pg.wait_for_selector('main[data-state=command]',timeout=4000)
 pg.mouse.move(5,5)
 def shot(n):pg.screenshot(path='forge/'+n+'.png')
 shot('battle')
 pg.keyboard.press('Escape');shot('pause')
 pg.keyboard.press('Escape'); pg.keyboard.press('2');pg.wait_for_timeout(500);shot('counter')
 pg.wait_for_selector('main[data-actor="Sable"]');shot('sable')
 pg.keyboard.press('2');pg.wait_for_selector('main[data-actor="Pip"]');pg.keyboard.press('ArrowRight');shot('pip')
 pg.keyboard.press('2')
 pg.wait_for_timeout(2550);shot('relay')
 b.close()
