from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(__file__).resolve().parent
doc=folder/'index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(doc.as_uri());p.wait_for_function('window.m',timeout=3500)
 r=p.evaluate("""()=>{
 const check={};
 for(let data of [{},{read:true},{read:true,solved:true},{read:true,solved:true,on:true,heard:true}])for(let id of [...TideScene.points.map(p=>p.id),'reply']){
  const pages=TideScene.story(id,data);
  const key=id+'-'+Object.keys(data).length;
  check[key]=Math.max(0,...pages.map(q=>Math.max(...q.line.split('\\n').map(str=>RidgeType.width(str)))));
 }return check
 }""")
 print('Max line widths',r);assert max(r.values())<555
 def tick(n=0):return p.evaluate('n=>tick(n)',n)
 def key(s='e'):p.keyboard.press(s);return tick()
 def hold(s,n):
  p.keyboard.down(s);r=tick(n);p.keyboard.up(s);return r
 def shot(name):p.screenshot(path=folder/(name+'.png'))
 def talk():
  for i in range(30):
   r=tick()
   if r['mode']!='dialogue':return r
   key()
  raise AssertionError(r)
 for saved in ['{}','{read:true}','{read:true,solved:true}','{heard:true}']:
  for id,path in {
     'stairs':[('s',50)],
     'fire':[('w',52),('a',248)],
     'chart':[('w',61),('a',86)],
     'well':[('d',246),('w',20)],
     'bell':[('d',159),('w',74)],
     'sable':[('d',70),('w',36)]
    }.items():
   p.evaluate('api.mute=true;reset('+saved+',false)')
   for k,n in path:r=hold(k,n)
   assert r['near']==id,(id,saved,r)
   key()
   if id=='bell' and ('solved' in saved or 'heard' in saved):
    tick(438);shot('caption');tick(92)
   if saved=='{}':
    tick(89);shot(id)
   s=talk()
   assert s['mode']=='explore',s
   print(saved,id,'OK',flush=True)
 assert not errors,errors
 b.close()
