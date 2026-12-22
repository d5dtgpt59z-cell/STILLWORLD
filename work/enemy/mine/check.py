import sys,json,io
from pathlib import Path
sys.dont_write_bytecode=True
base=Path.cwd()
sys.path.insert(0,str(base/'tests'))
from record import serve
from playwright.sync_api import sync_playwright
with serve(base/'index.html',io.BytesIO()) as (origin,endpoint),sync_playwright() as pw:
 for engine in [pw.chromium,pw.webkit,pw.firefox]:
  b=engine.launch()
  pg=b.new_page(viewport={'width':960,'height':540})
  pg.route('**/game.js',lambda r:r.fulfill(body='',content_type='application/javascript'))
  errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(origin+'/index.html')
  script=(base/'tests/highlights.js').read_text().replace("['mine','coals','hit',null,90]", "['mine','coals','hit',null,90],['mine','shriek','hit',null,90]")
  script=script.replace('async function flush(){','async function flush(){buffers.length=0; return;')
  r=pg.evaluate('('+script+')',{'endpoint':endpoint,'which':[7,8,9],'preview':[0,16,28,35,41,54,63]})
  assert not errors,errors
  print(engine.name,r['count'],r['rows'])
  b.close()
