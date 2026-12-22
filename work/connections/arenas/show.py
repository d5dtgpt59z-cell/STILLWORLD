from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
w=Path(__file__).resolve().parent
with sync_playwright() as pl:
 b=pl.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.goto((w/'preview.html').as_uri())
 p.wait_for_function('!!window.sliceReady',polling=80)
 p.evaluate('''()=>{window.demo=(name,id,chapter,u)=>{
 const im=window.gallery,c=document.getElementById("view").getContext("2d"),paint=BellPaint(c),hud=BellHUD(c,im,paint),mode='wait';
 c.imageSmoothingEnabled=false;
 const trial=u==='deep'?{below:{id:'well'}}:false;
 const trip=trial||u==='sea'&&{mode:'boat',x:267,y:409,map:window.graph||(window.graph=TideWorld.make(im,false))};
 const loc=BellScene.location(id,'',chapter,trip,false);
 if(u&&u!==loc.place&&u!=='deep')throw Error(name+':'+loc.place)
 const view=BellScene(c,im,paint,id,'',chapter,3,loc);
 const g=BellBattle(mode,(type,d,state)=>view.emit(type,d,state),id,trial?Object.assign([],{roam:{trial:'tidePet',roam:true,kind:id,chapter:14,level:24,target:25,fieldSize:3}}):undefined),s=g.s;
 for(const t of [0,1.3]){
 let f={s,id,time:t,selected:0,foe:null,target:null,mode,mute:false,motion:true,commands:g.list(s.actor,0),note:''};
 view.scene(f);hud.draw(f)
 }
 return [loc.place,c.canvas.toDataURL('image/png').split(',')[1]]
 }}''')
 for name,id,ch,place in [('packet','ray',3,'sea'),('post','postmaster',8,''),('meadow','parasol',1,''),('snow','echo',4,''),('spindle','governor',7,''),('grove','grove',2,''),('tide','tidebell',3,''),('garden','leviathan',9,''),('nest','diver',11,''),('chorus','chorus',4,''),('trial','ray',14,'deep'),('rail','conductor',12,''),('counter','archive',15,''),('bridge','bridge',0,''),('mine','mine',0,''),('mill','stoker',0,'')]:
  try:
   place,data=p.evaluate('a=>demo(...a)',[name,id,ch,place])
   print(name,place);(w/(name+'.png')).write_bytes(base64.b64decode(data))
  except Exception as e: print(str(e)[:270])
 b.close()
