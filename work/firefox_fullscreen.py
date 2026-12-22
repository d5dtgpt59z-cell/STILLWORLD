from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.firefox.launch()
 g=b.new_page(viewport={'width':1440,'height':900})
 g.on('console',lambda msg:print(msg.type,msg.text[:150]))
 g.on('pageerror',lambda e:print(e))
 g.goto(Path('../outputs/STILLWORLD.html').resolve().as_uri());g.wait_for_selector('main[data-scene]')
 g.evaluate("""() => { document.addEventListener('fullscreenerror', e=>console.log('error')); document.addEventListener('fullscreenchange',e=>console.log('changed '+performance.now()));}""")
 for i in range(2):
  g.keyboard.press("f")
  for x in (100,300,600,1200):
   g.wait_for_timeout(x);print(g.evaluate('''[!!document.fullscreenElement,document.fullscreenEnabled,document.querySelector('#expand').hidden,innerWidth,innerHeight]'''))
 b.close()
