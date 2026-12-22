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
   if(saved.mode==='mount'||boat&&saved.mode==='boat'||flight&&saved.mode==='air')h.mode=saved.mode
 }
 let below=null;
 function descend(data){
   rest();
   below=PostalDepths(api,context,()=>{
     below=null;rest();sync();api.fx('door');commit()
   },data);
   if(data!==saved?.below){api.fx('door');commit()}
 }
 let cabin=null,fromRoad=false,town=null,local=null,expiry=0,age=0,travelled=false;
 const flying=()=>h.mode==='air',afloat=()=>h.mode==='boat';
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
 function pass(x,y,land=true,landing=false){
   if(map.dry(x,y)!==land)return false;
   if(!land)return true;
   const k=map.index(x,y);
   return map.rock[k]<(landing?1:3)
 }
 function land(want,reach,landing=false){
   if(pass(h.x,h.y,want,landing))return [h.x,h.y];
   for(let r=1;r<=reach;r+=1)for(let i=0;i<32;i++){
     const x=h.x+r*sin(h.heading+i*PI/16),y=h.y-r*cos(h.heading+i*PI/16);
     if(pass(x,y,want,landing))return [x,y]
   }
 }
 if(!valid&&nearest(4)?.id==='rill')moveTo(227,397);
 else if(!valid&&nearest(4)&&pass(h.x,h.y+8))moveTo(h.x,h.y+8);
 if(!flying()){
   const at=land(!afloat(),48);if(at)moveTo(...at);else{h.mode='foot';moveTo(237,397)}
 }
 const onPier=()=>!afloat()&&!flying()&&h.x>=248.5&&h.x<253&&h.y>=402&&h.y<411;
 const here=()=>onPier()?map.pts.find(q=>q.id==='rill'):nearest(afloat()?34:17,afloat());
 // The story and the full survey share the same gates and arrival scripts.
 // Both views share the same Chapter I encounter receipts. The survey
 // uses five pursuit units per world unit and its own shoreline collision.
 const camps={east:[[130,198],[155,228],[224,269]],north:[[272,204],[177,179]]};
 const pack=FieldPursuit((x,y)=>pass(x/5,y/5),97,12,10);
 const patrols=(context.patrols||[]).map((q,i)=>{
   const [x,y]=camps[context.stage][i];
   return {...q,x:x*5,y:y*5,range:102}
 });
 // Patrol homes belong to the map. Walking, reloading and changing
 // direction never roll an encounter or spawn something in the player's path.
 const routes=[];
 for(let row=0;row<6;row++)for(let col=0;col<10;col++){
   const id=row*10+col;
   const x=round((col+.5)*W/10-X)+((id*37)%39-19);
   const y=round((row+.5)*H/6-Y)+((id*59)%41-20);
   const sea=!map.dry(x,y);
   const close=([a,b])=>hypot(delta(x-a,W),delta(y-b,H))<38;
   if(!pass(x,y,!sea)||map.pts.some(q=>close([q.x,q.y])||q.dock&&close(q.dock))||
      patrols.some(q=>close([q.x/5,q.y/5])))continue;
   const mob={slot:'survey'+id,kind:sea?'ray':['parasol','ray','coffin'][id%3],range:110,x:x*5,y:y*5,offset:id};
   const ai=FieldPursuit((a,b)=>pass(a/5,b/5,!sea),sea?152:97,sea?19:12,sea?17:10,.7);
   routes.push({sea,mob,ai})
 }
 function nearby(r){return !r.cleared&&!flying()&&r.sea===afloat()&&distance(r.mob.x/5,r.mob.y/5)<96}
 function refresh(){
   h.patrols=flying()||afloat()?[]:patrols.filter(q=>!api.flag(q.slot)).map(q=>{
     const at=pack.position(q),x=at.x/5,y=at.y/5;
     return {...q,x,y,alert:distance(x,y)<21&&!here()}
   });
   for(const visitor of routes)if(nearby(visitor)){
     const at=visitor.ai.position(visitor.mob),x=at.x/5,y=at.y/5;
     h.patrols.push({...visitor.mob,x,y,sea:visitor.sea,alert:distance(x,y)<22&&!here()})
   }
 }
 function encounter(q){
   rest();
   api.fight(q,()=>{pack.retreat();refresh();commit()})
 }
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
 // Use the same destination checks as E, including the Redpost prerequisite.
 // Non-town stops resume the actual room, never a fabricated street.
 // Keep the Redpost relief ferry and the island lens interactions independent.
 const anchor=!context.hub&&chapter>1&&context.room&&TideWorld.region(chapter,context.room).id;
 const atAnchor=q=>q&&!q.stage&&q.id===anchor&&['spindle','ferry','line','archive','ribs','cliff','wheel','saffra'].includes(q.id);
 const destination=()=>map.pts.find(onward)||map.pts.find(q=>atHub(q)||atAnchor(q));
 // Keep the live chapter authoritative. Walking straight back through the
 // marker resumes the same cobbles. A new approach uses that side's gate.
 const atHub=q=>q&&q.id===context.hub;
 const origin=valid&&Array.isArray(saved.origin)&&Number.isFinite(saved.origin[0]+saved.origin[1])?saved.origin:[h.x,h.y];
 function approach(q){
   const dx=delta(h.x-q.x,W),dy=delta(h.y-q.y,H);
   // Score each gate by its outward normal, then by its actual position.
   const stage=q.id==='lane'&&chapter===16?'morning':atHub(q)?context.stage:q.stage;
   const ends=TownLinks(stage).find(r=>r.id===q.id)?.ends.street;
   if(!ends)return dx>0?'east':'west';
   const score=([,x,y,,dir])=>({E:-dx,W:dx,S:-dy,N:dy}[dir]||0)+((x-836)*dx+(y-470)*dy)/1300;
   return score(ends.east)>score(ends.west)?'east':'west'
 }
 function enterHub(q){
   const moved=hypot(delta(h.x-origin[0],W),delta(h.y-origin[1],H))>3;
   rest();
   returnHome({hub:q.id,side:moved?approach(q):null,position:{x:h.x,y:h.y,heading:h.heading,dir:h.dir,mode:h.mode}})
 }
 const waypoint=q=>afloat()&&q.dock?q.dock:[q.x,q.y];
 function reminder(localGoal){
   if(h.atlas)return '';
   if(below)return below.goal();
   if(cabin||town)return cabin?.goal()||town?.goal()||'';
   const target=destination();
   if(!target)return 'Tab   Return   ·   '+localGoal();
   if(atHub(target)&&!onward(target)&&here()?.id===target.id&&!afloat()&&!flying()&&!onPier())
     return 'E   Enter '+target.name+'   ·   '+localGoal();
   if(flying())return 'I   Land near '+target.name+'   ·   Y   Map';
   const dest=target.name;
   if(here()?.id===target.id){
     if(afloat())return 'E   Moor at '+dest+'.';
     if(!onPier()||!boat)return 'E   '+(onward(target)==='post'?'Check the mail at ':'Enter ')+dest+'.';
   }
   const [x,y]=waypoint(target);
   const dir=['east','southeast','south','southwest','west','northwest','north','northeast'];
   const bearing=round(Math.atan2(delta(y-h.y,H),delta(x-h.x,W))*4/PI);
   return (afloat()?'Sail to ':'Head to ')+dest+'   ·   '+dir[(bearing+8)%8]+'   ·   Y   Map';
 }
 function proceed(dest){
   const k=context.stage+'Stop';
   rest();
   if(dest==='post')return api.say(k,()=>{api.mark(k);sync()});
   if(dest==='next'&&!api.flag(k))return api.say(k,()=>{api.mark(k);returnHome(dest)});
   returnHome(dest)
 }
 const allowed=q=>q?.stage&&q.chapter<=chapter&&!(q.id==='lane'&&chapter===7&&context.room!=='lane'&&context.room!=='home');
 function sync(){
   const q=here();
   h.near=q?.id||null;h.nearName=q?.name||'';
   h.nearAction=onPier()&&boat?'Board the packet':afloat()?q?'Moor at '+q.name:'':onward(q)||atHub(q)||atAnchor(q)?'Enter '+q.name:allowed(q)?'Visit '+q.name:q?'Inspect '+q.name:'';
   if(q&&!afloat()&&!allowed(q)&&!onward(q)&&!atHub(q)&&!atAnchor(q))h.nearAction='Inspect '+q.name;
   if(flying())h.nearAction='Land the ship';
   h.region=flying()?'Above the islands':afloat()?'The open sea':h.x<335?'The western roads':h.x<490?'The straits':'The eastern hills';
   const pilot=afloat()||flying();
   h.helpText=(flying()?'W S   Thrust    A D   Turn    Z   Cabin':pilot?'W S   Thrust    A D   Turn':h.mode==='mount'?'V   Park    Z   Cabin':'WASD   Move    V   Landship')+
     (boat&&!flying()?'    B   '+(afloat()?'Moor':'Boat'):'')+(flight?'    I   '+(flying()?'Land':'Fly'):'')+(chapter>=12&&!pilot?'    U   Below':'')+'    Y   Map    Tab   '+(camps[context.stage]||context.stage==='coast'?'Local road':'Return')
 }
 function say(text){h.tip=text;expiry=h.time+3;api.live(text)}
 function rest(){h.speed=0;h.bank=0;keys.clear()}
 function commit(){travelled=false;age=0;api.checkpoint()}
 function set(mode,pos){
   if(pos)moveTo(...pos);
   rest();h.mode=mode;for(const r of routes)r.ai.reset();refresh();h.tip='';h.idle=0;h.help=4;sync();api.fx('turn');api.live(h.helpText);commit()
 }
 function moor(){
   const q=nearest(37,true),xy=q?.id==='rill'?[227,397]:q?[q.x,q.y]:land(true,17);
   if(!xy)return say('Bring the boat closer to shore.');
   set('foot',xy)
 }
 function sail(){
   if(!boat)return say('The packet boat sails from Rillport in Chapter III.');
   if(afloat())return moor();
   const q=nearest(31);
   const xy=q?.dock||land(false,21);
   if(!xy)return say('Call the boat from a port or the water’s edge.');
   h.heading=q?.id==='rill'?PI:q?.dock?Math.atan2(xy[0]-q.x,q.y-xy[1]):Math.atan2(xy[0]-h.x,h.y-xy[1]);
   set('boat',xy)
 }
 function soar(){
   if(!flight)return say('At Pilgrim Sound in Chapter IX, the landship gets its wings.');
   if(flying()){
     const xy=land(true,9,true);
     if(!xy)return say('Find an open field, or press B over water.');
     return set('mount',xy)
   }
   if(!afloat())h.heading=0;
   h.launch=h.time;set('air');if(!api.flag('wingsSeen')){api.mark('wingsSeen');api.playFilm('home_flight',()=>{})}say('Wings out.   W S   Thrust    A D   Turn    Z   Cabin    I   Land')
 }
 function visit(q,pos){
   const stage=q.id==='lane'&&chapter===16?'morning':q.stage;
   const r=TownLinks(stage).find(a=>a.id===q.id);
   if(!r)return;
   const exit=()=>{town=null;local=null;h.help=1.8;rest();sync();commit()};
   const record=pos?.part==='square'?null:pos;
   const link={...api,get age(){return api.age},keys,passage:{},get lineKey(){return api.lineKey},get zoom(){return api.zoom},get reduced(){return api.reduced}};
   link.remote=true;
   const station=TownSquare(link,p,stage,r,q,approach(q),pos,exit,stage===context.stage?context.book:null);
   town=TownRoutes(link,p,stage,station,record);local=q.id;rest();
   if(!pos){api.fx('door');commit()}
 }
 function use(){
   if(afloat())return moor();
   if(flying())return soar();
   const q=here();
   if(!q)return say(h.helpText);
   if(onPier()&&boat)return sail();
   const dest=onward(q);
   if(dest)return proceed(dest);
   if(atHub(q))return enterHub(q);
   if(atAnchor(q)){rest();return returnHome()}
   if(allowed(q))return visit(q);
   if(q.id==='wick'){
     if(chapter<3)return say('The keeper is out on the packet run.');
     if(api.flag('wickLens'))return api.localLine(q.name,'A second light answers from the island south of the Sunwheel. The keeper calls it Last Watch.');
     api.mark('wickLens');api.fx('chest');
     return api.localLine('Keeper','You brought the post! Here, take my spare lens. Fit it aboard and you’ll see trouble coming a little sooner.')
   }
   if(q.id==='watch'){
     if(api.flag('watchWon'))return api.localLine(q.name,'The lamp is steady. A moth has settled on the warm glass.');
     if(chapter<14)return api.localLine(q.name,'The watch book ends in the middle of a name. Come back after the last train, in Chapter XIV.');
     if(!api.flag('beacon'))return api.localLine(q.name,'The lamp needs a lens. Try Wick Island east of Pearl Quay, then fit it aboard the ship.');
     return api.choose('A ray circles the lamp. Face the Last Watch?',['Leave it be','Light the beacon'],j=>{if(j)api.watchBattle()})
   }
   if(chapter>=9&&(q.id==='bridge'||q.id==='post')){
     const bridge=q.id==='bridge';
     if(!api.flag('reliefRun')){
       if(!bridge){
         api.mark('reliefCoil');
         return api.localLine('Redpost','The sorting hall stands empty. A coil of ferry cable is addressed to the crew at Bell Bridge. You take it along.')
       }
       if(!api.flag('reliefCoil'))return api.localLine('Bridge crew','The east span fell with the railway. There’s a cable at Redpost. Bring it here and we can rig the little ferry.');
       api.mark('reliefRun');api.fx('chest')
     }
     const to=map.pts.find(a=>a.id===(bridge?'post':'bridge'));
     return api.choose('Relief ferry • Cable secured',['Stay here','Cross to '+to.name],i=>{if(i)set('foot',[to.x,to.y])})
   }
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
 function board(savedDeck,road=false){
   rest();fromRoad=road&&!flying();if(!flying())h.mode='mount';sync();
   cabin=PostDeck(api,context,leaveCabin,()=>{rest();h.atlas=true},savedDeck,p);
   if(!savedDeck){api.fx('door');commit()}
 }
 function leaveCabin(){
   cabin=null;rest();api.fx('door');
   if(fromRoad)return returnHome();
   h.help=4;sync();commit()
 }
 function key(k){
   if(below)return below.key(k);
   if(!h.atlas&&!town&&k==='KeyU'&&!cabin){
     if(chapter<12)return say('The postal lifts reopen with the Drowned Line in Chapter XII.');
     if(flying()||afloat())return say('Land on solid ground before calling the postal lift.');
     return descend({id:({ribs:'field',city:'city',archive:'vault',line:'rail'})[here()?.id]||'field'})
   }
   if(cabin&&!h.atlas&&k==='KeyI')return descend({id:'captain'});
   if(cabin&&!h.atlas){
     if(cabin.key(k))return;
     if(k==='KeyZ'||k==='KeyX'||k==='Tab')return leaveCabin();
     if(k==='KeyY'){rest();h.atlas=true}
     else if(api.ok(k))cabin.use();
     return
   }
   if(k==='Tab'&&!h.atlas){rest();if(town){town=null;local=null;sync();commit();return}return returnHome()}
   if(town){town.key(k);return}
   if(k==='KeyY'||h.atlas&&['KeyX','Tab','KeyE'].includes(k)){rest();h.atlas=!h.atlas;return}
   if(h.atlas)return;
   if(k==='KeyX')return returnHome();
   if(k==='KeyZ'&&(h.mode==='mount'||flying()))return board();
   if(k==='KeyV'&&!flying()&&!afloat())return set(h.mode==='foot'?'mount':'foot');
   if(k==='KeyB')return sail();
   if(k==='KeyI')return soar();
   if(api.ok(k))return use()
 }
 function tick(dt){
   if(below)return below.tick(dt);
   if(town)return town.tick(dt);
   if(h.atlas)return;
   if(cabin)return cabin.tick(dt);
   // A fast landship can otherwise cross an entire footprint in a frame.
   const count=Math.max(1,Math.ceil(dt/.025));
   for(let i=0;i<count;i++)if(advance(dt/count))break
 }
 function advance(dt){
   h.time+=dt;age+=dt;h.help-=dt;
   if(h.time>expiry)h.tip='';
   const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
   const dash=keys.has('ShiftLeft')||keys.has('ShiftRight'),pilot=afloat()||flying();
   const pace=({foot:29,mount:64,air:127,boat:65})[h.mode]*(dash?1.66:1);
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
   const before=h.steps,walkable=(x,y)=>flying()||pass(x,y,!afloat());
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
   }else h.idle+=dt;
   sync();
   if(patrols.length){
     const hit=pack.step(dt,{x:5*h.x,y:5*h.y},patrols.filter(q=>!api.flag(q.slot)),!!here()||flying()||afloat());
     if(hit){encounter(hit);return true}
   }
   for(const r of routes){
     if(!nearby(r))continue;
     const {mob,ai}=r;
     const hero={x:mob.x+delta(h.x-mob.x/5,W)*5,y:mob.y+delta(h.y-mob.y/5,H)*5};
     if(ai.step(dt,hero,[mob],!!here())){
       r.cleared=true;rest();refresh();commit();api.roam(mob.kind);return true
     }
   }
   refresh();
   if(travelled&&(age>2||h.idle>.14&&!dx&&!dy))commit()
 }
 function bookmark(){
   return {origin,below:below?.state(),deck:cabin?.info(),fromRoad,x:h.x,y:h.y,mode:h.mode,dir:h.dir,heading:h.heading,local,town:town?.townWalk?.()||town?.townSquare?.()}
 }
 sync();refresh();
 if(flight&&!api.flag('wingsSeen')&&!valid){
   say('Pilgrim Sound fitted your landship with wings.    I   Take off');
   expiry=6
 }
 if(valid&&saved.deck&&(h.mode==='mount'||flying()))board(saved.deck,!!saved.fromRoad&&['coast','east','north'].includes(context.stage));
 if(valid&&saved.local&&!cabin&&saved.town&&here()?.id===saved.local&&allowed(here()))visit(here(),saved.town);
 if(valid&&saved.below&&(cabin||chapter>=12)&&!town)descend(saved.below);
 return {reminder,tick,key,board,bookmark,study:()=>({id:h.patrols.find(q=>q.alert)?.kind}),draw(hidden){if(below)below.draw(hidden);else if(cabin&&!h.atlas)cabin.draw(hidden);else if(town)town.draw(hidden);else {const target=api.compass&&destination();view.draw(map,h,hidden,api.compass,target&&waypoint(target))}},
   get score(){return town?town.score||'road':below?(cabin?'homecoming':'vault'):'road'},state:()=>town?.state()||{...h,state:'travel'},status:()=>({...h,below:below?.state(),local,cabin:!!cabin,deck:cabin?.info()}),pause(open){rest();below?.stop();cabin?.stop();town?.pause(open);if(open)commit()},
   get inTown(){return !!town},get chart(){return town?.chart},interior:()=>!!below||!!cabin||town?.interior()||false,
   goal:()=>below?.goal()||cabin?.goal()||town?.goal()||h.helpText,place:()=>below?below.place():cabin?(flying()?'Airship':'Landship'):town?.place()||h.nearName||h.region,ambient:dt=>town?.ambient(dt),
   neighborhoodNote:()=>town?.neighborhoodNote?.(),busy:()=>!!town?.busy?.()}
};
