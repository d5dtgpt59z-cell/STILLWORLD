from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
dst=Path('../../work/road-entry')
target=Path('index.html').resolve().as_uri()
browser=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as pw:
 b=getattr(pw,browser).launch(**({'args':['--disable-audio-output']} if browser=='chromium' else {}))
 for idx,(seed,kind,zoom,test) in enumerate([(2,'coffin',1,'normal'),(5,'ray',2,'normal'),(259,'parasol',0,'normal'),(5,'ray',1,'skip'),(259,'parasol',2,'reduced'),(2,'coffin',1,'walk')]):
  p=b.new_page(viewport={'width':960,'height':540},reduced_motion='reduce' if test=='reduced' else 'no-preference')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""(()=>{
    const k='magnusoft.stillworld.minute.1';
    localStorage.setItem(k,JSON.stringify({version:1,stage:'east',flags:{joined:true},seed:SEED,tide:{},elapsed:50,pos:null}));
    localStorage.setItem(k+'.settings',JSON.stringify({timing:'active',zoom:ZOOM,mute:true}));
    let frame,t=0;
    window.requestAnimationFrame=f=>{frame=f;return 1};
    window.stepTest=([n,ms=50,untilWild=false])=>{
      while(n--){frame(t+=ms);if(untilWild&&sliceState().wildNear)break}
      return sliceState()
    }
  })()""".replace('SEED',str(seed)).replace('ZOOM',str(zoom)))
  p.goto(target)
  try:p.wait_for_function('!!window.sliceReady',polling=20,timeout=6000)
  except Exception:
   print(errors,flush=True)
   raise
  press=p.keyboard.press
  def run(*args):return p.evaluate('stepTest',list(args))
  def shot(name):
   if browser=='chromium' and test=='normal':p.screenshot(path=dst/(kind+'-'+name+'.png'))
  press('e');assert run(19)['stage']=='east'
  p.keyboard.down('s')
  s=run(60,50,True)
  assert s['wildNear']==kind,s
  p.keyboard.up('s');run(4)
  if test=='walk':
   p.keyboard.down('s');s=run(24)
   assert s['mode']=='travel' and s['encounter']==None,s
   p.close();print(test,'passed');continue
  shot('alert')
  press('e')
  s=run(0)
  assert s['mode']==('command' if test=='reduced' else 'transition'),s
  if test=='normal':
   for i,j in enumerate([4,5,7,7,6,5]):
    s=run(j,20);assert s['mode']=='transition' and s['detail']['clock']==0,s;shot('t'+str(i))
    if i==1:
     press('h');st=run(10)
     assert st['mode']=='paused' and st['detail']['entry']==s['detail']['entry'],st
     press('h')
   s=run(4,20);assert s['mode']=='transition',s
   s=run(3,20);assert s['mode']=='command' and s['detail']['clock']==0,s;shot('start')
  elif test=='skip':run(2)
  press('1');s=run(1,20)
  assert s['detail']['commands']==1 and s['detail']['action']=='attack',s
  assert not errors,errors
  print(browser,kind,test,zoom,'pass',flush=True)
  p.close()
 b.close()
