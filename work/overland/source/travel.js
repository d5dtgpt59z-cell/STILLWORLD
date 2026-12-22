// A journey has a story position and an independent overland position.
// Visiting an open district never advances the chapter or resets its switches.
window.WorldJourney=function(api,p,context,view,map,returnHome,saved){
 'use strict';
 const {keys}=api,{W,H,X,Y,delta,wrap}=TideWorld;
 const {min,max,sin,cos,abs,hypot,PI,round,floor}=Math;
 const {chapter,who}=context,boat=chapter>=3,flight=chapter>=9;
 const valid=typeof saved==='object'&&saved&&Number.isFinite(saved.x+saved.y+saved.heading);
 const h={x:context.x,y:context.y,chapter,who,dir:'S',heading:PI,mode:'foot',
   bank:0,time:0,speed:0,steps:0,idle:0,tip:'',help:6,atlas:false};
 if(valid){
   h.x=wrap(saved.x,W,X);h.y=wrap(saved.y,H,Y);
   if(['N','S','W','E'].includes(saved.dir))h.dir=saved.dir;
   h.heading=delta(saved.heading,2*PI);
   if(saved.mode==='stag'||boat&&saved.mode==='boat'||flight&&saved.mode==='air')h.mode=saved.mode
 }
 let town=null,local=null,expiry=0,age=0,travelled=false;
 const flying=()=>h.mode==='air',afloat=()=>h.mode==='boat';
 const roll=()=>205+Math.random()*160;
 let until=valid&&saved.until>0&&saved.until<600?saved.until:roll();
 const distance=(x,y)=>hypot(delta(x-h.x,W),delta(y-h.y,H));
 const nearest=(range,dock=false)=>{
   let best=null,dist=range;
   for(const q of map.pts){
     if(dock&&!q.dock)continue;
     const d=dock?distance(...q.dock):distance(q.x,q.y);
     if(d<dist){best=q;dist=d}
   }
   return best
 };
 function moveTo(x,y){h.x=wrap(x,W,X);h.y=wrap(y,H,Y)}
 function land(want,reach){
   if(map.dry(h.x,h.y)===want)return [h.x,h.y];
   for(let r=1;r<=reach;r+=1)for(let i=0;i<32;i++){
     const x=h.x+r*sin(h.heading+i*PI/16),y=h.y-r*cos(h.heading+i*PI/16);
     if(map.dry(x,y)===want)return [x,y]
   }
 }
 if(!flying()){
   const at=land(!afloat(),48);if(at)moveTo(...at);else{h.mode='foot';moveTo(237,397)}
 }
 const here=()=>nearest(afloat()?34:22,afloat());
 const allowed=q=>q?.stage&&q.chapter<=chapter&&!(q.id==='lane'&&chapter===7&&context.room!=='lane'&&context.room!=='home');
 function sync(){
   const q=here();
   h.near=q?.id||null;h.nearName=q?.name||'';
   h.nearAction=afloat()?q?'Moor at '+q.name:'':allowed(q)?'Visit '+q.name:q?'Inspect '+q.name:'';
   h.region=flying()?'Above the islands':afloat()?'The open sea':h.x<335?'The western roads':h.x<490?'The straits':'The eastern hills';
   const pilot=afloat()||flying();
   h.helpText=(pilot?'W S   Thrust    A D   Turn':'WASD   Move    V   '+(h.mode==='stag'?'Dismount':'Ride'))+
     (boat?'    B   '+(afloat()?'Moor':'Boat'):'')+(flight?'    I   '+(flying()?'Land':'Fly'):'')+'    Y   Map    Tab   Return'
 }
 function say(text){h.tip=text;expiry=h.time+3;api.live(text)}
 function rest(){h.speed=0;h.bank=0;keys.clear()}
 function commit(){travelled=false;age=0;api.checkpoint()}
 function set(mode,pos){
   if(pos)moveTo(...pos);
   rest();h.mode=mode;h.tip='';h.idle=0;h.help=4;sync();api.fx('turn');api.live(h.helpText);commit()
 }
 function moor(){
   const q=nearest(37,true),xy=q?[q.x,q.y]:land(true,17);
   if(!xy)return say('Bring the boat closer to shore.');
   set('foot',xy)
 }
 function sail(){
   if(!boat)return say('The packet boat sails from Rillport in Chapter III.');
   if(afloat())return moor();
   const q=nearest(31);
   const xy=q?.dock||land(false,21);
   if(!xy)return say('Call the boat from a port or the water’s edge.');
   h.heading=q?.dock?Math.atan2(xy[0]-q.x,q.y-xy[1]):Math.atan2(xy[0]-h.x,h.y-xy[1]);
   set('boat',xy)
 }
 function soar(){
   if(!flight)return say('The airship is waiting at Pilgrim Sound in Chapter IX.');
   if(flying()){
     const xy=land(true,15);
     if(!xy)return say('Land over ground or press B over the water.');
     return set('foot',xy)
   }
   if(!afloat())h.heading=0;
   set('air')
 }
 function visit(q,pos){
   const stage=q.id==='lane'&&chapter===16?'morning':q.stage;
   const r=TownLinks(stage).find(a=>a.id===q.id);
   if(!r)return;
   const exit=()=>{town=null;local=null;h.help=1.8;rest();sync()};
   // Remote town exits return to the same plotted location. Story rooms,
   // including shops with plot locks, still belong to the current chapter.
   const station={room:r.main,state:()=>({state:'walk'}),snapshot:()=>({}),arrive:exit};
   const record=pos||{id:r.id,part:'street'};
   const link={...api,keys,passage:{},get lineKey(){return api.lineKey},get zoom(){return api.zoom},get reduced(){return api.reduced}};
   link.remote=true;
   town=TownRoutes(link,p,stage,station,record);local=q.id;rest();
   if(!pos){api.fx('door');commit()}
 }
 function use(){
   if(afloat())return moor();
   if(flying())return soar();
   const q=here();
   if(!q)return say(h.helpText);
   if(allowed(q))return visit(q);
   const note={
     bridge:'A bell-shaped dent runs across both rails.',post:'The red flag is up. The night mail has gone out.',
     spindle:'The wheel turns once for every seven strokes of the bell.',
     wheel:'The shadow of a brass spoke crosses the water.',saffra:'The last orange groves before the salt flats.',
     line:'The post train runs below this stretch of water.',ribs:'There’s a line of rivets in the white stone.',
     cliff:'Every arch bears a different postmark.',lane:'A clock tower and a field of bare foundations.',
     ferry:'The ferry steps are slick with salt.',archive:'The line is still open.'
   };
   api.localLine(q.name,note[q.id]||'The landing is closed. The local mail has yet to arrive.')
 }
 function key(k){
   if(k==='Tab'&&!h.atlas){rest();return returnHome()}
   if(town){if(k==='KeyX'){town=null;local=null;rest();commit()}else town.key(k);return}
   if(k==='KeyY'||h.atlas&&['KeyX','Tab','KeyE'].includes(k)){rest();h.atlas=!h.atlas;return}
   if(h.atlas)return;
   if(k==='KeyX')return returnHome();
   if(k==='KeyV'&&!flying()&&!afloat())return set(h.mode==='foot'?'stag':'foot');
   if(k==='KeyB')return sail();
   if(k==='KeyI')return soar();
   if(api.ok(k))return use()
 }
 function tick(dt){
   if(town)return town.tick(dt);
   if(h.atlas)return;
   h.time+=dt;age+=dt;h.help-=dt;
   if(h.time>expiry)h.tip='';
   const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
   const dash=keys.has('ShiftLeft')||keys.has('ShiftRight'),pilot=afloat()||flying();
   const pace=({foot:29,stag:64,air:127,boat:65})[h.mode]*(dash?1.66:1);
   const n=hypot(dx,dy)||1,dist=pace*dt;
   if(pilot){
     h.heading=delta(h.heading+dx*dt*(flying()?1.68:1.9),2*PI);
     h.bank+=(dx-h.bank)*(1-Math.exp(-9*dt));
     if(dx)travelled=true
   }else if(dx||dy){
     h.dir=dx?(dx>0?'E':'W'):(dy>0?'S':'N');h.heading=Math.atan2(dx,-dy)
   }
   const steps=Math.ceil(dist/.75)||1,step=dist/steps;
   const vx=step*(pilot?-dy*sin(h.heading):dx/n),vy=step*(pilot?dy*cos(h.heading):dy/n);
   const before=h.steps,walkable=(x,y)=>flying()||map.dry(x,y)!==afloat();
   if(vx||vy)for(let j=0;j<steps;j++){
     const x=h.x+vx,y=h.y+vy;
     if(walkable(x,y)){moveTo(x,y);h.steps+=step}
     else if(vx&&walkable(x,h.y)){moveTo(x,h.y);h.steps+=abs(vx)}
     else if(vy&&walkable(h.x,y)){moveTo(h.x,y);h.steps+=abs(vy)}
     else break
   }
   const d=h.steps-before;
   h.speed=d>.01?(dash?1:.46):0;
   if(d>.01){
     h.idle=0;travelled=true;
     if(!pilot&&floor(before/14)!==floor(h.steps/14))api.step();
     if(!flying())until-=d*(h.mode==='stag'?.68:1)
   }else h.idle+=dt;
   sync();
   if(d>.01&&until<=0&&!flying()&&!here()){
     const choices=afloat()?['ray','ray','coffin']:h.y>300?['parasol','parasol','coffin']:['coffin','ray','parasol'];
     until=roll();rest();commit();api.roam(choices[floor(Math.random()*choices.length)]);return
   }
   if(travelled&&(age>2||h.idle>.14&&!dx&&!dy))commit()
 }
 function bookmark(){
   return {x:h.x,y:h.y,mode:h.mode,dir:h.dir,heading:h.heading,until,local,town:town?.townWalk?.()}
 }
 sync();
 if(valid&&saved.local&&saved.town&&here()?.id===saved.local&&allowed(here()))visit(here(),saved.town);
 return {tick,key,bookmark,draw(hidden){if(town)town.draw(hidden);else view.draw(map,h,hidden,api.compass)},
   state:()=>town?.state()||{...h,state:'travel'},status:()=>({...h,local}),pause(open){rest();town?.pause(open);if(open)commit()},
   get inTown(){return !!town},get chart(){return town?.chart},interior:()=>town?.interior()||false,
   goal:()=>town?.goal()||h.helpText,place:()=>town?.place()||h.nearName||h.region,ambient:dt=>town?.ambient(dt),
   neighborhoodNote:()=>town?.neighborhoodNote?.(),busy:()=>!!town?.busy?.()}
};
