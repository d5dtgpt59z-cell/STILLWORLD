// Keep the chapter running underneath the walk. Its diary, world map,
// shop receipts and existing doorway coordinates stay in their old format.
window.TownRoutes=function(api,p,stage,base,saved){
 'use strict';
 const links=TownLinks(stage);
 if(!links.length)return base;
 const view=TownView(api,p),coast=!base.snapshot;
 let side=null,elapsed=0;
 const here=()=>coast?(base.state().inside?.id||base.state().id):base.room;
 const key=(route,part)=>'lanes_'+route.id+'_'+part;
 const has=(route,part)=>!!api.flag(key(route,part));
 const lamp=route=>has(route,'lit');
 const names=(r,d)=>d==='street'?r.name:r.room;
 const area=()=>base.field?null:here();
 const road=()=>links.find(r=>r.main===area()||Object.values(r.ends.room).some(a=>a[0]===area()));
 const walk=TrailWalk(api,p,()=>side.plan,()=>side.plan.scale);
 const gate=r=>r.gate&&!r.gate[0].split(' ').every(k=>base.snapshot()[k])?r.gate[1]:null;
 function doors(){
   const id=area(),list=[];
   if(!id)return list;
   for(const r of links)for(const layer of ['street','room']){
     for(const [end,[where,x,y,title,dir]] of Object.entries(r.ends[layer])){
       if(id!==where)continue;
       const inside=where!==r.main;
       const dx=inside?(dir==='E'?-54:54):(dir==='E'?-24:dir==='W'?24:0);
       const dy=inside?0:dir==='N'?19:-23;
       list.push({id:'to_'+r.id+'_'+layer+'_'+end,x,y,reach:inside?76:56,ax:x+dx,ay:y+dy,dir,inside,
         label:names(r,layer),route:r,layer,end,lit:lamp(r)})
     }
   }
   return list
 }
 function nearest(points,h){
   let best=null,min=1.001;
   for(const q of points){
     const d=Math.hypot(q.x-h.x,q.y-h.y)/q.reach;
     if(d<min){min=d;best=q}
   }
   return best
 }
 function entry(points){
   if(!points.length)return null;
   const data=base.state(),h=data.inside||data;
   if(h.near||!coast&&data.state!=='walk')return null;
   return nearest(points,h)
 }
 function load(route,part,end,pos){
   const {variant,style}=route,inside=part==='room';
   const factory=route.id==='bay'?TownHarbor:['rill','sky','pilgrim'].includes(variant)?TownTerrace:TownStreet;
   const plan=inside?TownInside(style,api.im,variant==='snow',variant):factory(variant,api.im);
   const [x,y]=plan.stops[end];
   plan.spawn=[x,y];plan.speed=inside?1.17:1.13;
   const picture=Object.assign(document.createElement('canvas'),{width:plan.width,height:plan.height});
   plan.paint(picture.getContext('2d'));
   side={route,part,plan,picture,name:names(route,part),age:0,time:0};
   if(!inside)side.trail=Wayside.trail(plan,walk.open);
   const dir=end==='door'?(inside?'N':'S'):end==='west'?'E':'W';
   walk.reset(pos?.x??x,pos?.y??y,['N','S','E','W'].includes(pos?.dir)?pos.dir:dir);
   api.tip('',0);api.live(side.name+'. Y opens the local map.')
 }
 function info(){
   const {route:r,part:d}=side,book=LampStories[r.id];
   const [item,person,hint,view,text]=book[d];
   const night=r.variant==='snow',late=r.variant.endsWith('After')||r.variant==='morning';
   const both=has(r,'room')&&has(r,'street'),lit=lamp(r);
   const idle=night?'There are marks for a ribbon by the pies and a tin star on the shelves. A repair fee is tucked inside.':hint;
   const local=night?(d==='room'?'Empty coat':'Unlit lamp'):person;
   return {item,local,view,both,lit,
     scene:late&&book.after&&d==='street'?book.after:text,
     line:lit?night?'The star is still turning. A stripe of light moves across the empty coat.':book.done:
       both?'Both pieces fit. The lamp is ready to light.':idle}
 }
 // The street board and the shelter register are separate from the lamp.
 // An intact pre-flood light can guide a family back, but cannot find them.
 const notices={
   bay:['Nettie','Blue thread around her thumb. Last seen mending the packet nets.','The blue thread is tied to my bunk. My sister will know it.'],
   rill:['Tom','Lost at the packet stairs. He carries a sack of sour oranges.','We ate the oranges. My sister can have all the seeds.'],
   city:['Elin','Please ask the sorting crew. She was on the lower canal boat.','We climbed out through the parcel hatch. Tell my fathers I can swim now.'],
   works:['Ash','My son was taking coal up to the mill when the bridge went.','The mill is empty. I wheeled the coal round to the stoves here.'],
   wood:['Sedge','My little brother left a trail of white caps. The trail ends at the water.','I ran out of mushrooms. Will you tell my sister?'],
   lane:['Ada','Grandmother went out to take down the flags. She wears a red scarf.','My scarf is on the bell rope. My grandson will recognise it.'],
   abbey:['Rue','She went to collect the washing. My daughter signs with her left hand.','A handprint in blue ink. Under it, a little drawing of a clothesline.'],
   sky:['Tern','My husband was cleaning the mirror. His lunch is still on the sill.','Tell him I saved our little mirror. He can shave when I get back.'],
   quay:['Kitty','Two plaits, one ribbon. My niece went looking for the market boat.','I tied my ribbon to the mooring. I can see it from here.'],
   pilgrim:['Gil','My father took the wrong train at the split. He can’t read the boards.','I can hear my girl calling the stops when it gets quiet here.']
 };
 function notice(r,d,b){
   const [name,missing,reply]=notices[r.id],seen=has(r,'search'),found=has(r,'reply'),home=has(r,'home');
   if(home){
     const goods=TrailGrowth.catalog(p),kind=['bay','wood','abbey','lane','pilgrim'].includes(r.id)?'armor':'weapon';
     const lot=d==='room'?6:goods.filter(i=>TrailGrowth.wares[i].kind===kind).pop();
     const item=TrailGrowth.wares[lot];
     return api.choose(name+' • Relief stall',[b.view,item.name+'   '+item.price+' coins','Leave'],i=>{
       if(!i)return api.localLine(b.view,b.scene);
       if(i!==1)return;
       const reason=TrailGrowth.canBuy(p,lot);
       if(reason)return api.localLine(name,reason);
       if(TrailGrowth.buy(p,lot)){api.fx('coin');api.checkpoint();api.localLine(name,item.name+' packed. '+item.info)}
     })
   }
   if(!seen&&d==='room')return api.localLine(b.view,b.scene);
   if(d==='room'){
     api.mark(key(r,'reply'));
     return api.localLine(name,reply+' Take this to the notice board outside.')
   }
   if(!found){
     api.mark(key(r,'search'));
     return api.localLine('Missing • '+name,missing+' Check the register in '+r.room+'.')
   }
   if(!b.lit)return api.localLine('Shelter pass','The way back is too dark. Repair the lamp, then leave the reply here.');
   api.mark(key(r,'home'),{familyPost:true});api.fx('chest');
   api.localLine(name,'I saw the lamp from the shelter! We’re together again. We’ll sell spare gear here and tonics inside.')
 }
 function stops(){
   const {route:r,part:d,plan}=side,b=info(),found=has(r,d);
   const labels={look:b.view,local:!b.lit&&b.both?'Light the lamp':b.local,find:found?'Check the spot':b.item,
     door:names(r,d==='room'?'street':'room'),west:r.ends[d].west[3],east:r.ends[d].east[3]};
   if(api.flag('broken')&&notices[r.id]){
     if(has(r,'home'))labels.look='Relief stall';
     else if(d==='street')labels.look=has(r,'reply')?'Deliver the reply':'Missing persons';
     else if(has(r,'search'))labels.look='Shelter register'
   }
   const points=Object.entries(plan.stops).map(([id,[x,y,reach,ax,ay]])=>({
     id,x,y,reach,ax,ay,label:api.remote&&(id==='west'||id==='east')?'World map':labels[id],exit:['west','east','door'].includes(id),
     used:id==='find'?found:id==='local'?b.lit:false
   }));
   const path=side.trail;
   if(path&&Wayside.towns[r.id]){
     const [label]=Wayside.towns[r.id];
     points.push({id:'route',x:path.x,y:path.y,ax:path.x,ay:path.y-12,reach:40,label:!has(r,'route')?'Read the waybill':has(r,'home')&&!has(r,'fixed')?'Rebuild '+label:label,used:true})
   }
   return points
 }
 function note(){
   const r=side?.route||road();
   if(!r||!side&&!has(r,'street')&&!has(r,'room')&&!lamp(r))return null;
   const book=LampStories[r.id];
   const pieces=['street','room'].map(d=>(has(r,d)?'Found ':'Seek ')+book[d][0].toLowerCase());
   return [r.name,lamp(r)?'Lamp lit. The repair fee was paid.':pieces.join('   ·   ')]
 }
 function inspect(id){
   const {route:r,part:d}=side,book=LampStories[r.id],b=info();
   if(id==='route'){
     const [name,,who,line,site]=Wayside.towns[r.id];
     if(!has(r,'route')){
       api.mark(key(r,'route'));api.checkpoint();api.fx('pickup');
       return api.localLine(name,'A delivery route runs through here. The waybill calls for '+site+'. '+(has(r,'home')?'Check the stake again with '+who+'.':api.flag('broken')?'Find '+who+' through the missing board.':'The lamp keeper has marked this spot for later.'))
     }
     if(has(r,'fixed'))return api.choose(name,['Talk to '+who,'Take the back way inside','Leave'],i=>{
       if(i===0)api.localLine(who,line);
       if(i===1)cross(()=>{load(r,'room','door');api.fx('door')})
     });
     if(has(r,'home')){
       api.mark(key(r,'fixed'));api.checkpoint();api.fx('chest');
       return api.localLine(who,'We put up '+site+' together. '+line)
     }
     return api.choose(name,['Take the back way to '+r.room,'Stay here'],i=>{
       if(!i)cross(()=>{load(r,'room','door');api.fx('door')})
     })
   }
   if(id==='look'&&api.flag('broken')&&notices[r.id])return notice(r,d,b);
   if(id==='look')return api.localLine(b.view,b.scene);
   if(id==='find'){
     if(has(r,d))return api.localLine(b.item,lamp(r)?'The lamp is burning steadily.':'You already have this piece.');
     api.fx('pickup');api.mark(key(r,d));
     const other=d==='room'?'street':'room';
     const line=has(r,other)?'Both pieces fit. Bring them to the lamp.':'Look for the '+book[other][0].toLowerCase()+' in '+names(r,other)+'.';
     return api.localLine(b.item,'Found the '+b.item.toLowerCase()+'. '+line)
   }
   if(!b.lit&&b.both){
     const paid=TrailGrowth.lightTown(p,r.id);
     api.fx('coin');api.mark(key(r,'lit'));
     return api.localLine(b.local,(r.variant==='snow'?'A little star turns in the dark.':book.done)+(paid?'   +12 coins.':''))
   }
   const hour=((api.age||0)+78)%180;
   if(d==='street'&&(hour>138||hour<32)&&!b.lit)return api.localLine('A note on the lamp','I’ve gone indoors. Leave any spare parts by the door. I’ll be back at first light.');
   api.localLine(b.local,b.line)
 }
 function cross(fn){
   api.keys.clear();api.tip('',0);view.remember();
   api.passage.moving=true;
   try{fn()}finally{api.passage.moving=false}
   api.checkpoint()
 }
 function use(q){
   const {route:r,part:d}=side;
   walk.rest();
   if(!q)return api.tip(goal());
   if(!q.exit){walk.hero.dir='N';return inspect(q.id)}
   if(q.id==='door')return cross(()=>{load(r,d==='street'?'room':'street','door');api.fx('door')});
   const [id,x,y,,dir]=r.ends[d][q.id];
   const lock=!api.remote&&d==='room'&&q.id==='west'&&gate(r);
   if(lock)return api.localLine(q.label,lock);
   cross(()=>{side=null;view.leave();base.arrive(id,x,y,dir)})
 }
 function goal(){
   if(!side)return base.goal();
   const {route:r,part:d}=side,b=info();
   if(b.lit)return 'Lamp lit.   Y   Exits and local map';
   if(b.both)return 'Bring both pieces to the lamp.   Y   Map';
   return has(r,d)?'Find the other piece in '+names(r,d==='street'?'room':'street')+'.':'Explore '+side.name+'.   Y   Map'
 }
 function keypress(k){
   if(side){
     if(api.ok(k))use(nearest(stops(),walk.hero));
     else if(k==='KeyQ'&&p.companion)api.tip('Follow the glint.   Y   Map');
     return
   }
   if(!api.ok(k)||base.field)return base.key(k);
   const q=entry(doors());
   if(q)return cross(()=>{load(q.route,q.layer,q.end);api.fx('door')});
   // A front door uses the unmodified chapter visit, including any dialogue,
   // recruitment, trade gate or return coordinate chosen by the story.
   const before=area(),r=road();
   if(!r)return base.key(k);
   const d=base.state(),target=(d.inside||d).near;
   const door=['house','chandlery','out','shop','pantry','ledger','innOut','officeOut','stores','leave','store',
      'paper','home','street','door','outfitter','workshop','bill','outside','dome','return'].includes(target);
   api.passage.moving=door;
   try{base.key(k)}finally{api.passage.moving=false}
   if(door&&!base.field&&area()!==before)view.remember()
 }
 function chart(){
   if(side)return {plan:{name:side.name,picture:side.picture},hero:walk.hero,points:stops(),route:lamp(side.route)?'Lamp lit':'Lamp parts   '+Number(has(side.route,'street')+has(side.route,'room'))+' / 2'};
   const a=base.chart();
   return a&&{...a,points:[...a.points,...doors()]}
 }
 const townWalk=()=>side?{id:side.route.id,part:side.part,x:walk.hero.x,y:walk.hero.y,dir:walk.hero.dir}:undefined;
 function state(){
   if(!side)return base.state();
   const points=stops(),h=walk.hero;
   return {state:'walk',district:side.part,name:side.name,room:'lanes_'+side.route.id+'_'+side.part,
     x:h.x,y:h.y,dir:h.dir,near:nearest(points,h)?.id||null,targets:points.map(q=>[q.id,q.x,q.y]),points,
     monsters:[],goal:goal(),progress:base.snapshot?.()}
 }
 function draw(hidden){
   if(side){
     const pts=stops();
     view.draw(side,walk,pts,nearest(pts,walk.hero),elapsed,hidden,lamp(side.route))
   }else{
     const links=doors(),near=entry(links);
     if(links.length)api.passage.paint=(h,t,scale)=>view.approach(h,t,links,near,scale);
     try{base.draw(hidden)}finally{api.passage.paint=null}
     if(!hidden)view.caption(near)
   }
   elapsed=0;view.reveal()
 }
 function ambient(dt){
   view.advance(dt);elapsed+=dt;
   if(side)side.time+=dt;else base.ambient?.(dt)
 }
 function tick(dt){
   if(!side){view.advance(dt);return base.tick(dt)}
   ambient(dt);side.age+=dt;
   if(!api.lineKey)walk.move(dt)
 }
 const r=road();
 if(saved&&r&&r.id===saved.id&&['street','room'].includes(saved.part)&&!base.field&&
    (coast||base.state().state==='walk'))load(r,saved.part,'door',saved);
 return Object.assign(Object.create(base),{townWalk,townPosition:coast?base.state:null,state,draw,key:keypress,
   tick,ambient,chart,goal,neighborhoodNote:note,place:()=>side?.name||base.place(),
   interior:()=>side?side.part==='room':base.interior(),
   busy:()=>side?!!nearest(stops(),walk.hero):base.busy()||!!entry(doors()),
   pause:v=>{if(!side)return base.pause?.(v);walk.rest();if(v)api.checkpoint()},
   study:()=>side?null:base.study?.()})
};
