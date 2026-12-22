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
  def seq(route):
    for pair in route.split():
      if pair[0]=='!':
        s=p.evaluate('town.state()')
        print(pair,s['near'],round(s['x']),round(s['y']))
        p.screenshot(path=root/('path-'+pair[1:]+'.png'))
        p.keyboard.press('e')
      else:
        k,n=pair[0],int(pair[1:])
        p.keyboard.down(k)
        s=p.evaluate('n=>{for(let i=0;i<n;i++)town.tick(.05);town.draw();return town.state()}',n)
        p.keyboard.up(k)
        print(pair,round(s['x']),round(s['y']))
  seq('w49 a44 !pip d60 w10 d104 !ferry a59 s27 !boats w27 a63 s9 a75 !lighthouse')
  p.evaluate("reset('bay','lighthouse')")
  seq('d33 !pip d44 s68 !exit')
  p.evaluate("reset('works')")
  seq('w19 a60 !supper d115 w10 !cart d32 w10 !forge s11 a54 w26 a16 !wheel s14 a38 w22 !mill s22 d55 w9 d24 w13 !lift')
  print(p.evaluate("fired"))
