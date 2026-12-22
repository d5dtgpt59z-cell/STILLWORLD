from pathlib import Path
from playwright.sync_api import sync_playwright
import json
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((w/'Theater.html').as_uri())
 p.evaluate('window.ready')
 rows=[]
 for i in range(1,9):
  with p.expect_navigation(wait_until='load',url=lambda u:'#post' in u):
   p.keyboard.press('Alt+Digit'+str(i))
  p.wait_for_function('i=>window.project && project.scene===Reels[PostFilms[i-1]]',arg=i)
  data=p.evaluate('window.ready')
  p.keyboard.press('e')
  p.wait_for_timeout(480)
  p.keyboard.press('e')
  print(i,data,flush=True)
  assert data['id'].startswith('post')
  rows.append(data)
 b.close()
 assert not errors,errors
 assert sum(r['total'] for r in rows)==2880
 (w/'screen.json').write_text(json.dumps(rows,indent=2))
