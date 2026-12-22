from pathlib import Path
f=Path('world/travel.js')
s=f.read_text().replace('function land(want,reach){\n   if(map.dry(h.x,h.y)===want)',"""function pass(x,y,land=true,landing=false){
   if(map.dry(x,y)!==land)return false;
   if(!land)return true;
   const k=map.index(x,y);
   return map.rock[k]<(landing?1:3)
 }
 function land(want,reach,landing=false){
   if(pass(h.x,h.y,want,landing))""").replace('if(map.dry(x,y)===want)','if(pass(x,y,want,landing))')
s=s.replace('const xy=land(true,15);','const xy=land(true,9,true);').replace('Land over ground or press B over the water.','Find an open field, or press B over water.').replace('map.dry(x,y)!==afloat()','pass(x,y,!afloat())')
s=s.replace("h.mode==='stag'?.68:1","h.mode==='stag'?.68:afloat()?1.45:1")
s=s.replace(' const here=()=>nearest(afloat()?34:22,afloat());',""" const here=()=>nearest(afloat()?34:17,afloat());
 // The story and the full survey share the same gates and arrival scripts.
 function onward(q){
   if(!q)return;
   const {stage,room,book}=context;
   if(stage==='coast'&&q.id==='bay'||stage==='north'&&q.id==='works')return 'next';
   if(stage==='east'){
     if(q.id==='post'&&!api.flag('eastStop'))return 'post';
     if(q.id==='bridge'&&api.flag('eastStop'))return 'next'
   }
   if(chapter===3){
     if(room==='rill'&&q.id==='bay'&&book?.list)return 'harbor';
     if(room==='harbor'&&q.id==='wood'&&book?.primed)return 'landing';
     if(room==='harbor'&&q.id==='rill'&&!book?.primed)return 'rill'
   }
 }
 function proceed(dest){
   const k=context.stage+'Stop';
   rest();
   if(dest==='post')return api.say(k,()=>{api.mark(k);sync()});
   if(dest==='next'&&!api.flag(k))return api.say(k,()=>{api.mark(k);returnHome(dest)});
   returnHome(dest)
 }""")
s=s.replace(":'':allowed(q)?",":'':onward(q)?'Enter '+q.name:allowed(q)?")
s=s.replace('if(allowed(q))return visit(q);',"""const dest=onward(q);
   if(dest)return proceed(dest);
   if(allowed(q))return visit(q);""")
s=s.replace("if(!flying()){\n   const at=", """if(!valid&&nearest(4)&&pass(h.x,h.y+8))moveTo(h.x,h.y+8);
 if(!flying()){
   const at=""")
s=s.replace("if(k==='KeyX'){town=null;local=null;rest();commit()}","if(k==='KeyX'){town=null;local=null;rest();sync();commit()}")
f.write_text(s)
f=Path('game.js')
s=f.read_text().replace("return {x,y,chapter,who:","return {x,y,chapter,stage,book:scene?.snapshot?.(),who:").replace('const back=()=>{travel=null;moveFocus();mix();save();live(scene.goal())};',"""const back=dest=>{
   travel=null;moveFocus();mix();
   if(dest==='next')return done();
   if(dest==='rill')return scene.arrive('rill',1300,423,'W');
   if(dest==='landing'||dest==='harbor')return scene.arrive(dest);
   save();live(scene.goal())
 };""").replace("return voyage()>=9&&!film","return !travel&&voyage()>=9&&!film")
f.write_text(s)
f=Path('world/land.js')
s=f.read_text().replace('return [85+(x-484)*.249,195+(y-542)*.228]',"""// Match the painted district to its actual western waypoints.
     const keys=[[1200,559,248,190],[484,542,85,196],[675,550,136,205],[944,882,264,254],
       [1325,556,300,248],[867,381,182,164],[767,241,161,131],[878,523,176,196]];
     let a=0,b=0,n=0;
     for(const [px,py,u,v] of keys){
       const z=1/(1+(x-px)**2+(y-py)**2);
       a+=(u+(x-px)*.22)*z;b+=(v+(y-py)*.206)*z;n+=z
     }
     return [a/n,b/n]""")
f.write_text(s)
