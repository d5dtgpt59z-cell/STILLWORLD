from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
def go(page):
 def reset(k,c=False):page.evaluate("([key,c])=>reset(key,c)",[k,c])
 def step(keys='',dt=.2,name=None,motion=True):
  st=page.evaluate("v=>advance(v)",{'keys':keys,'dt':dt,'draw':True,'motion':motion})
  print(keys,dt,round(st['x']),round(st['y']),st['alert'],st['outcome'])
  if name:page.screenshot(path=name+'.png')
  return st
 reset('bridge')
 step('' ,1,'bridge-in')
 step('W',1.18,'bridge-alert')
 step('S',.67,'bridge-back')
 assert step('W',2,'bridge-on')['outcome']=='battle'
 reset('bridge')
 step('A',.65)
 assert step('W',4,'bridge-pass')['outcome']=='exit'
 reset('bridge',True)
 step('' ,.7,'bridge-clear')
 assert step('W',2)['outcome']=='exit'
 reset('mine')
 step('' ,.7,'mine-in')
 step('D',1.35,'mine-west')
 step('W',.35,'mine-alert')
 step('S',.4,'mine-retreat')
 assert step('W',1.22,'mine-on')['outcome']=='battle'
 reset('mine')
 step('A',1.65)
 step('W',2.65)
 step('D',1.65,'mine-lift')
 assert step('W',.61,'mine-pass')['outcome']=='exit'
 reset('mine',True)
 step('' ,.7,'mine-clear')
 step('W',1.15)
 step('A',1.2)
 assert step('W',1)['outcome']=='exit'
 reset('mine')
 step('D',2.16)
 assert step('W',3,'mine-bat')['outcome']=='battle'
 for k in ['bridge','mine']:
  reset(k)
  step('',1,motion=False); img1=page.screenshot()
  step('',5,motion=False); assert page.screenshot()==img1
  if k=='mine':step('D',1.35,motion=False)
  assert step('W',2,motion=False)['outcome']=='battle'
with sync_playwright() as p:
 for eng in sys.argv[1:] or ['chromium']:
  b=getattr(p,eng).launch()
  page=b.new_page(viewport={'width':960,'height':540})
  page.on('console',lambda msg:print(msg.text));page.on('pageerror',lambda err:print(err))
  page.goto(Path('page.html').resolve().as_uri())
  page.wait_for_function("window.ready===true",timeout=2000)
  try:go(page)
  finally:b.close()
