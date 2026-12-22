from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
p=Path.cwd()
d=Path('../../work/copper/devices').resolve()
base=p.as_uri()+'/'
(d/'test.html').write_text(f"""<!doctype html><html><head><meta charset='UTF-8'><base href='{base}'><style>*{{margin:0;padding:0;}}</style></head><body><canvas id="screen" width=960 height=540></canvas><script src='type.js'></script><script src='pause/lettering.js'></script><script src='combat/menu-ink.js'></script><script src='copper/devices.js'></script>
<script>
const c=document.getElementById("screen").getContext('2d'), props=CopperProps(), im={{}}, work={{}}, events=[];
const api={{c,im,ok:k=>k==='KeyE',keys:new Set(),fx:n=>events.push(n),reduced:false,live(){{}}}};
function paintProps(){{
   c.fillStyle='#7f6a86';c.fillRect(0,0,960,540);
   c.fillStyle='#24152a';c.fillRect(0,330,960,210);
   props.cart(c,251,244,336);props.chest(c,590,244,192);props.chest(c,824,244,192,true);
   for(let i=0;i<2;i++){{
      const y=316+i*134;
      props.cart(c,201,y,146);props.chest(c,416,y,93);props.chest(c,587,y,93,true);
      props.cart(c,706,y,82);props.chest(c,833,y,55);
   }}
}}
const ready=Promise.all(['copperUpper','tideWorks','pauseInk'].map(async id=>{{const img=im[id]=new Image();img.src='assets/'+id+'.png';await img.decode()}}).concat(PauseLettering.loaded)).then(()=>paintProps());
let dev;
function make(){{dev=CopperDevice(api,work,(...r)=>events.push(r),()=>events.push('close'),()=>events.push('save'))}}
function step(keyseq,kind){{
  if(kind)dev.open(kind);
  for(const k of keyseq.split(''))dev.key('Key'+k.toUpperCase());
  dev.tick(.8);dev.draw();return {{work,events,state:dev.state()}}
}}
</script></body></html>""")
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport=dict(width=960,height=540))
 page.on('pageerror',lambda e: print(str(e)))
 page.goto((d/'test.html').as_uri())
 page.evaluate('ready')
 page.screenshot(path=d/'props.png')
 if len(sys.argv)>1:sys.exit(0)
 page.evaluate("make()")
 for kind,actions in {'pump':['','www','wdwww','e'],'rail':['','w','ds','dw','e','s','e']}.items():
   for i,a in enumerate(actions):
      r=page.evaluate('step('+json.dumps(a)+','+(json.dumps(kind) if i in [0,5] else 'null')+')')
      print(kind,i,r['state'] or r['events'][-3:])
      if r['state']: page.screenshot(path=d/(kind+str(i)+'.png'))
 b.close()
