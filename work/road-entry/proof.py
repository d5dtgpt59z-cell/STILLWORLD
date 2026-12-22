from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,time,sys
base=Path('../../work/road-entry')
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page()
 page.goto(Path('../STILLWORLD-First-Light.html').resolve().as_uri())
 for n in ['roaming','approach']:
  page.add_script_tag(path=str(Path(n+'.js')))
 result=page.evaluate("""async()=>{
  const im={};await Promise.all(Object.entries(ArtFiles).map(async ([k,src])=>{const p=new Image;p.src=src;await p.decode();im[k]=p}));
  const m=document.createElement('canvas');m.width=960;m.height=540;const c=m.getContext('2d',{alpha:false,willReadFrequently:true});
  c.imageSmoothingEnabled=false;
  const api={c,im,zoom:1,keys:new Set(),sound:{event(){}},flag:()=>false,fx:()=>{},step:()=>{}};
  const sheet=document.createElement('canvas');sheet.width=320*4;sheet.height=180*3;const g=sheet.getContext('2d');
  const result={};
  for(const [ii,id] of ['coffin','parasol','ray'].entries()){
   api.zoom=[1,0,2][ii];let wild;
   for(let i=1200;i<30000;i++){
    wild=Roadlife(api,'east',i);
    if(wild.all()[0].kind===id&&wild.all()[0].x===510)break;
   }
   const scene=Journey(api,'east');api.keys.add('KeyS');
   for(let i=0;i<77;i++){scene.tick(.017);wild.tick(.017,scene.state())}
   api.keys.clear();
   if(!wild.active())throw Error('no monster '+JSON.stringify([wild.all(),scene.state()]));
   scene.draw(false,wild.draw);g.drawImage(m,0,0,320,180);
   const entry=wild.approach(scene),paint=BellPaint(c),hud=BellHUD(c,im,paint),view=BellScene(c,im,paint);
   const game=BellBattle('wait',(kind,d,s)=>view.emit(kind,d,s),id),s=game.s;
   const f={s,time:0,motion:true,selected:0,target:null,foe:null,id,mode:'wait',mute:false,commands:game.list(),note:''};
   const draw=()=>view.scene(f),menus=()=>hud.draw(f);let fi=1;
   for(const t of [.11,.17,.21,.255,.31,.395,.486,.562,.626,.703,.813]){
     entry.tick(t-entry.age);entry.draw(draw,menus);
     g.drawImage(m,fi%4*320,Math.floor(fi/4)*180,320,180);
     if(t===.395)result[id+'close']=m.toDataURL().split(',')[1];
     fi++;
   }
   result[id]=sheet.toDataURL().split(',')[1];
  }
  return result
 }""")
 for k,v in result.items():(base/(k+'.png')).write_bytes(base64.b64decode(v))
