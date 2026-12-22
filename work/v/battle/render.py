from pathlib import Path
import re,sys,json
from playwright.sync_api import sync_playwright
base=Path.cwd()
d=Path(__file__).resolve().parent
scripts=[s for s in re.findall(r'script src="([^"]+)"',(base/'index.html').read_text()) if s.startswith('combat/') or s in ['type.js','encounter.js']]
assets={s.stem:s.resolve().as_uri() for s in (base/'assets').glob('*.png') if re.fullmatch(r'(noll|hush|orrik|venn|sable|pip|morrow|vesper)(Motion|\d)?|lacewing|ray|coffin|parasol|whistle|warden(Field)?|.*Arena|mine|meadow|slag(Field)?|inspector(Field)?|bridge|bell\d',s.stem)}
assert 'hushMotion' in assets
if 'governor' in sys.argv or 'escort' in sys.argv: assert 'spireArena' in assets
page='<!doctype html><meta charset="UTF-8"><style>body{margin:0}</style><canvas width="960" height="540"></canvas>'+''.join(f'<script src="{(base/s).resolve().as_uri()}"></script>' for s in scripts)
page+='<script>const assets='+json.dumps(assets)+';\n'+(d/'render.js').read_text()+'</script>'
(d/(sys.argv[1]+'-render.html')).write_text(page)
with sync_playwright() as pw:
 b=getattr(pw,sys.argv[1]).launch()
 p=b.new_page(viewport=dict(width=960,height=540))
 errs=[]
 p.on('pageerror',lambda e:(errs.append(str(e)),print('error',str(e),flush=True)))
 p.goto((d/(sys.argv[1]+'-render.html')).as_uri())
 p.wait_for_function('window.done',timeout=15000)
 for v in sys.argv[2:]:
  p.evaluate('reduced=>window.reduced=reduced',sys.argv[1]=='firefox')
  p.evaluate('id=>start(id)',v)
  seen=set()
  for j in range(1300):
   label=p.evaluate('step()')
   if label and label not in seen:
    seen.add(label)
    if sys.argv[1]=='chromium' and label in ('menu0','castFlotsam','fireFlotsam','castsalvage','castmimic','castShadow Play','peakphase','peakpunch','peaksurge','castedict','win','loss'):p.screenshot(path=d/(v+'-'+label+'.png'))
   if label=='win' or label=='loss':break
  print(v,sorted(seen),errs,flush=True)
  for k in ['breaker','inspector','regent','lacewing','whistle','ray','coffin']:
   if k not in p.evaluate('fight.study().seen'):continue
   p.evaluate('id=>study(id)',k)
   if sys.argv[1]=='chromium':p.screenshot(path=d/(v+'-guide-'+k+'.png'))
  assert label=='win'
  assert not errs
 print(p.evaluate('music()'))
 b.close()
