from playwright.sync_api import sync_playwright
from pathlib import Path
import hashlib,json
root=Path('../..')
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={'width':1440,'height':860})
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('notes/Towns.html').resolve().as_uri())
 visited=set()
 for n in range(10):
  button=page.locator('#towns button').nth(n)
  name=button.text_content()
  button.click()
  page.wait_for_function("name=>document.getElementById('place').textContent===name",arg=name)
  for j in range(page.locator('#time button').count()):
   page.locator('#time button').nth(j).click()
   page.wait_for_function("j=>document.querySelectorAll('#time button')[j].ariaPressed==='true'&&[...document.images].every(i=>i.complete&&i.naturalWidth===960&&i.naturalHeight===540)",arg=j,timeout=3500)
   visited.update(page.evaluate('[...document.images].map(i=>i.src)'))
   if n==0 and j==0:page.screenshot(path=root/'work/towns/maps-wide.jpg',quality=88)
 assert len(visited)==30,len(visited)
 page.set_viewport_size({'width':414,'height':896})
 assert page.evaluate('document.documentElement.scrollWidth<=414')
 print('10 town selectors, 30 views, narrow layout confirmed')
 source=(root/'.nodeterm/project.json')
 project=json.loads(source.read_text())
 assert len(project['nodes'])==1 and project['nodes'][0]['kind']=='web'
 r=page.goto(project['nodes'][0]['url'])
 page.wait_for_function('!!window.sliceReady')
 html=Path('../STILLWORLD-First-Light.html').read_bytes()
 from urllib.request import urlopen
 with urlopen(r.url) as response:assert response.read(len(html))==html
 print('Game in preview matches standalone',len(html),hashlib.sha256(html).hexdigest())
 page.keyboard.press('2')
 page.wait_for_function("sliceState().stage==='bough'")
 print('Preview chapter II',page.evaluate("typeof TownRoutes+' '+TownLinks('bough')[0].name"))
 assert not errors,errors
 b.close()
