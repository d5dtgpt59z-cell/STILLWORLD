from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
  b=getattr(pw,sys.argv[1] if len(sys.argv)>1 else 'chromium').launch()
  p=b.new_page(viewport=dict(width=960,height=540))
  p.on("pageerror",lambda e: print(e))
  p.goto((root/"sim.html").as_uri())
  p.wait_for_function("window.ready",timeout=3000)
  def move(keys,n,shot=None):
    for k in keys:p.keyboard.down(k)
    s=p.evaluate("n=>animate(n,false)",n)
    for k in keys:p.keyboard.up(k)
    if shot:p.screenshot(path=root/(shot+'.png'))
    print(keys,n,round(s['x']),round(s['y']),s['near'])
    return s
  def seq(path):
    for i in path.split():
      k,n,*s=i.split(':')
      move(k,int(n),s[0] if s else None)
      if s:p.keyboard.press('e')
  move('',1,'bay')
  for route in ['w:148 a:132:pip a:41:bells a:57:lighthouse','w:175 d:358:ferry','w:175 d:184 s:82:boats','w:215 d:44 w:54:blue','s:52:exit']:
    p.evaluate("reset()")
    seq(route)
  p.evaluate("reset('works')")
  move('',1,'works')
  for route in ['w:129 a:72 w:69:mill','w:178 d:36:wheel','w:159 d:167 w:31:lift','w:95 d:166:cart','w:90 d:260 w:22:forge','w:56 a:179:supper a:68 w:20:house']:
    p.evaluate("reset('works')")
    seq(route)
  print(p.evaluate("fired"))
