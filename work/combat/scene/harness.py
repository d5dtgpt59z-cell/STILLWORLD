from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,json
root=Path('outputs/STILLWORLD-Battle-System').resolve(); here=Path('work/combat/scene').resolve()
html='''<!doctype html><meta charset="utf-8"><body style="margin:0;background:#0b0818"><canvas width="960" height="540"></canvas><script>window.im={};</script>'''
ids=['bridge','mine','venn','sable','pip','bell0','bell1','bell2','bell3','slag','whistle']
for k in ids:
 html+='''<script>im.%s=new Image; im.%s.src="data:image/png;base64,%s"</script>'''%(k,k,base64.b64encode((root/'assets'/(k+'.png')).read_bytes()).decode())
for script in ['type.js','paint.js','icons.js','scene.js']:
 html+='<script>'+ (root/script).read_text()+'</script>'
html+='<script>'+(here/'case.js').read_text()+'</script>'
(here/'test.html').write_text(html)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror', lambda e: print('ERR:',e))
 p.goto((here/'test.html').as_uri())
 p.evaluate("()=>Promise.all(Object.values(im).map(p=>p.decode()))")
 for a in ['bridge','mine']:
  for verb in (sys.argv[1:] or ['ready','charge','survey','prep','aim','seek','fist','strike','leap','land','guard','tonic','toll','return','relay','mail','redirect','dead','warned','phase','reduced']):
   p.evaluate("([id,verb])=>render(id,verb)",[a,verb])
   p.screenshot(path=here/(a+'-'+verb+'.png'))
 print(p.evaluate("()=>{let t=performance.now();for(let i=0;i<240;i++)run(i);return performance.now()-t}"))
 b.close()
