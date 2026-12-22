from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
folder=Path(__file__).resolve().parent
src=(folder/'../../../outputs/STILLWORLD-First-Light').resolve()
doc=folder/'index.html'
ss=''.join('<script src="'+(src/(js+'.js')).as_uri()+'"></script>' for js in 'type actors dialogue tide/audio tide/scene tide/room-fx tide/atmosphere lighthouse'.split())
doc.write_text('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><canvas id="screen" width="960" height="540"></canvas>'+ss+"""
<script>
const api={c:document.querySelector("canvas").getContext("2d"),im:{},keys:new Set(),reduced:false,mute:false,save(s){window.check=s},live(text){},done(){window.complete=true}};
function reset(save,reduced){
 api.reduced=reduced;
 window.m=SliceTide(api,save);m.tick(0);m.draw();
}
async function load(){
 await Promise.all(['vennP','sableP','room','sea','vennField','sableField'].map(k=>{
 const img=api.im[k]=new Image();img.src='"""+(src/'assets').as_uri()+"""/'+k+(k.endsWith('P')?'.webp':'.png');return img.decode()
 }));
 reset({},false)
}
window.onkeydown=e=>{if(e.repeat)return;TideAudio.start();api.keys.add(e.code);m.key(e.code);m.draw()};
window.onkeyup=e=>api.keys.delete(e.code);
function tick(n){
 for(let i=0;i<n;i++){m.tick(1/60);if(!(i%4))m.draw()}
 m.draw();return m.state()
}
load()
</script>""")
def check(engine,zoom):
 browser=engine.launch()
 p=browser.new_page(viewport={'width':960,'height':540}); errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.goto(doc.as_uri());p.wait_for_function('window.m',timeout=3500)
 p.evaluate('k=>{api.zoom=k;reset({},false)}',zoom)
 def tick(n=0):return p.evaluate('n=>tick(n)',n)
 def key(s='e'):p.keyboard.press(s);return tick()
 def hold(s,n):
  p.keyboard.down(s);r=tick(n);p.keyboard.up(s);print(s,n,r['x'],r['y'],r['near']);return r
 def shot(name):
  if engine.name=='chromium':p.screenshot(path=folder/(f'z{zoom}-'+name+'.png'))
 def talk():
  for i in range(30):
   r=tick()
   if r['mode']!='dialogue':return r
   key()
  raise AssertionError(r)
 tick(5);shot('intro')
 assert hold('w',62)['near']=='book';shot('walk');key();tick(103);shot('book')
 assert talk()['mode']=='dial'
 tick(67);shot('dial');key();shot('wrong')
 assert tick()['attempts']==1
 key('d');key();assert tick()['attempts']==2;shot('hint')
 key('a');key('x');assert tick()['mode']=='explore';shot('return')
 key();assert tick()['mode']=='dial'
 for _ in range(7):key('a')
 s=tick(25);assert s['ticks']==7;shot('settime')
 key();tick(20);shot('lock')
 assert tick(65)['mode']=='explore';shot('solved')
 hold('s',49);shot('walksouth');hold('d',159);shot('walkeast');assert hold('w',69)['near']=='bell'
 shot('by-bell');key();tick(20);shot('pull');tick(420);shot('ring');assert tick(70)['mode']=='dialogue'
 tick(85);shot('reply');s=talk();assert s['heard'] and s['strokes']==6;shot('heard')
 assert p.evaluate('window.check')=={'read':True,'solved':True,'heard':True}
 hold('s',123); assert hold('a',146)['near']=='stairs';tick(5);shot('stairs')
 key();tick(100);shot('stair-talk');talk();assert p.evaluate('window.complete')
 p.evaluate('reset({read:true},true)');hold('w',62);assert key()['mode']=='dial'
 for _ in range(7):key('a')
 tick(10);shot('unassisted')
 assert key()['solved']
 p.evaluate('reset({read:true,solved:true},true)');assert tick()['ticks']==7
 p.evaluate('reset({heard:true},true)');assert hold('s',50)['near']=='stairs'
 assert not errors,errors
 print(engine.name,'passed')
 browser.close()
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium']:
  for zoom in (1,2,0):check(getattr(pw,engine),zoom)
