from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,json
sys.path.insert(0,str(Path('tests').resolve()))
from run import CLOCK
folder=Path(__file__).resolve().parent/'final'
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--allow-file-access-from-files'])
 for i in [int(v) for v in sys.argv[1:]] or range(1,17):
  p=b.new_page(viewport={'width':960,'height':540})
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script(CLOCK)
  p.add_init_script("localStorage.setItem('magnusoft.stillworld.minute.1',"+json.dumps(Path('dungeons/starts/%d.json'%i).read_text())+");")
  p.goto(Path('index.html').resolve().as_uri())
  p.wait_for_function('!!window.sliceReady',timeout=15000,polling=25)
  def tick(n):return p.evaluate("window.__walkSlice([%d,[],false])[1]"%n)
  s=tick(6)
  if s['stage']=='title' and s['titleMenu']['selected']!='Continue':print(s['titleMenu'])
  p.keyboard.press('e');s=tick(25)
  for _ in range(18):
   if s['mode']!='dialogue':break
   p.keyboard.press('e');s=tick(4)
  s=tick(11)
  print(i,s['stage'],s['mode'],s['detail'].get('room'),s['goal'],errors[-2:])
  p.keyboard.down('w')
  for k in range(8):
   s=tick(4)
   print(s['mode'],s['detail'].get('x'),s['detail'].get('y'),errors)
   key='moving'+str(k)+'-'
   if key=='chart':
    p.keyboard.press('y');s=tick(5)
   data=p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")
   (folder/(key+str(i)+'.png')).write_bytes(base64.b64decode(data))
  p.close()
assert not errors,errors
