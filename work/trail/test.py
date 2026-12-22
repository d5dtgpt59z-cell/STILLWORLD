from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
w=Path(__file__).parent
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 page=browser.new_page(viewport={'width':960,'height':540})
 page.on("pageerror",lambda e:print(e))
 page.goto((w/'test.html').as_uri())
 page.evaluate('loaded')
 for kind in ['coast','east','north']:
  for fl in (True,False):
   name=kind+str(fl)
   page.evaluate("start('%s',%s)"%(kind,str(fl).lower()))
   page.screenshot(path=w/(name+'.png'))
   dd=('W' if kind!='coast' else 'A') if fl else 'S' if kind=='east' else 'A'
   for n in (42,52):
    page.evaluate("tick('%s',%i)"%(dd,n))
    page.screenshot(path=w/(name+str(n)+'.png'))
 for dir in ['W','N','E','S']:
  for run in (True,False):
   uri=page.evaluate("isolate('%s',%s)"%(dir,str(run).lower()))
   page.screenshot(path=w/(dir+str(run)+'.png'),clip={'x':0,'y':0,'width':800,'height':300})
 browser.close()
