"""A full encounter using normal clock time, real browser input and a visible game canvas."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
src=Path(sys.argv[1] if len(sys.argv)>1 else 'STILLWORLD-The-Bell-Keeper.html').resolve()
Path('captures').mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1440,'height':900})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto(src.as_uri())
    pg.wait_for_selector('main[data-state="command"]')
    pg.mouse.move(0,0)
    pg.keyboard.press('f')
    pg.wait_for_function("!!document.fullscreenElement")
    pg.keyboard.press('f')
    pg.wait_for_function("!document.fullscreenElement")
    pg.keyboard.press('2')
    pg.wait_for_selector('main[data-actor="Sable"]')
    pg.keyboard.press('2')
    pg.wait_for_selector('main[data-actor="Pip"]')
    pg.keyboard.press('2')
    pg.wait_for_selector('main[data-hp="1074"]')
    print('243 relay at native timing',flush=True)
    for n in range(32):
        pg.wait_for_selector('main:is([data-state="command"],[data-state="win"],[data-state="loss"])',timeout=12000)
        state=pg.locator('main').evaluate('x=>({...x.dataset})')
        print(n+4,state['actor'],state['state'],state['phase'],state['hp'],flush=True)
        if state['state']!='command':break
        pg.keyboard.press('2')
        if pg.locator('main').get_attribute('data-state')=='command':pg.keyboard.press('1')
    assert not errors,errors
    assert state['state']=='win'
    pg.wait_for_timeout(1600)
    pg.keyboard.press('Enter')
    assert pg.locator('main').get_attribute('data-hp')=='1340'
    b.close()
    print('Passed real-time Wait run, fullscreen and retry.')
