from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
here=Path(__file__).resolve().parent
game=here.parents[1]/'outputs'/'STILLWORLD-First-Light'
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':640,'height':360})
 p.on('pageerror',lambda e:print('ERROR',e))
 for seq in sys.argv[1:]:
  key,*frames=seq.split(',')
  p.goto((game/'theater/stage.html').as_uri()+'#'+key);p.reload()
  print(p.evaluate('window.ready'))
  for f in frames:
   p.evaluate('(f)=>{project.seek(f);document.querySelector("#credit").hidden=true}',int(f))
   p.screenshot(path=here/f'{key}{f}.png')
 b.close()
