from pathlib import Path
import re,sys,json
from playwright.sync_api import sync_playwright
base=Path.cwd()
d=Path(__file__).resolve().parent
scripts=[s for s in re.findall(r'script src="([^"]+)"',(base/'index.html').read_text()) if s.startswith('combat/') or s in ['type.js','encounter.js']]
assets={s.stem:s.resolve().as_uri() for s in (base/'assets').glob('*.png') if re.fullmatch(r'(orrik|venn|sable|pip|morrow|vesper)(Motion|\d)?|lacewing|ray|coffin|parasol|whistle|warden(Field)?|.*Arena|mine|meadow|slag|bridge|bell\d',s.stem)}
page='<!doctype html><meta charset="UTF-8"><style>body{margin:0}</style><canvas width="960" height="540"></canvas>'+''.join(f'<script src="{(base/s).resolve().as_uri()}"></script>' for s in scripts)
page+='<script>const assets='+json.dumps(assets)+';\n'+(d/'render.js').read_text()+'</script>'
(d/(sys.argv[1]+'-replay.html')).write_text(page)
with sync_playwright() as pw:
 b=getattr(pw,sys.argv[1]).launch()
 p=b.new_page(viewport=dict(width=960,height=540))
 errs=[]
 p.on('pageerror',lambda e:(errs.append(str(e)),print('error',str(e),flush=True)))
 p.goto((d/(sys.argv[1]+'-replay.html')).as_uri())
 p.wait_for_function('window.done',timeout=11000)
 for v in sys.argv[2:]:
  p.evaluate('id=>start(id)',v)
  seen=set()
  for j in range(700):
   label=p.evaluate('step()')
   if label and label not in seen:
    seen.add(label)
    if sys.argv[1]=='chromium' and (label.startswith('menu') or label=='win' or 'Duet' in label):p.screenshot(path=d/('route-'+v+'-'+label+'.png'))
   if label=='win' or label=='loss':break
  print(v,sorted(seen),errs,flush=True)
  for k in ['lacewing','choir','whistle','ray']:
   if k not in p.evaluate('fight.study().seen'):continue
   p.evaluate('id=>study(id)',k)
   if False:p.screenshot(path=d/(v+'-guide-'+k+'.png'))
  assert label=='win'
  assert not errs
 print(p.evaluate('music()'),flush=True)
 b.close()
