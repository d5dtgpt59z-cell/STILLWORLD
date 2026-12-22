from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
root=Path.cwd()
html=d/'ferry.html'
html.write_text("""<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block}</style><canvas width="960" height="540"></canvas><script>window.TideUI={};</script>"""+''.join('<script src="'+(root/p).as_uri()+'"></script>'for p in ['actors.js','grove/scene.js','dungeons/ferry.js']))
with sync_playwright() as pw:
 for engine in ['chromium','webkit','firefox']:
  b=getattr(pw,engine).launch()
  p=b.new_page(viewport={'width':960,'height':540})
  err=[]
  p.on('pageerror',lambda exc:err.append(str(exc)))
  p.goto(html.as_uri())
  p.evaluate("""async dir=>{
   const im={},c=document.querySelector('canvas').getContext('2d');
   for(const name of ['path2','vennField','sableField','morrowField','pipField']){
    const i=new Image();i.src=dir+'/'+name+'.png';await i.decode();im[name]=i
   }
   const a={im,c,zoom:1},rooms={path2:{art:'path2',name:'Grove',scale:.63,stops:[]}};
   window.draw=(party,z,t=1)=>{
    const x=1128,y=752;
    const scene=GroveScene(a,{},{},{rooms,light(){GroveFerry.draw(c,x,y,t)},overlay(){},people(){},intro(){return false},camera(){return {x:x*z-480,y:y*z-280,z}}})
    const cast=[0,1,2,3].map((hero,i)=>({x:x+[-10,-30,31,11][i],y:y+[-6,7,0,11][i],hero,stride:0,time:t,dir:'E',walking:false,run:false,idle:1,distance:0,speed:0}))
    scene.render({room:'path2',hero:cast[0],party:cast.slice(0,party),targets:[],monsters:[],time:t,age:10,hidden:true});
   }
  }""",(root/'assets').as_uri())
  for cast,z in [(3,1.42),(4,1.85),(0,4)]:
   p.evaluate("([n,z])=>draw(n,z)",[cast,z]);assert not err,err
   if engine=='chromium':p.screenshot(path=d/f'group{cast}.png')
  b.close()
  print(engine,'ok',flush=True)

