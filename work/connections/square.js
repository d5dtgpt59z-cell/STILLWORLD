
// A visit outside the current chapter uses the same floor, footprints and
// side doors. Story triggers only run on the live chapter, never on a copy.
window.TownSquare=function(api,p,stage,r,city,side,saved,exit){
 const n=StillCampaign.voyages[stage],story=n===3?SoundingLine:n===4?LongRest:window.Crossings[n];
 const rooms={...GrovePlaces,...story?.rooms};
 if(stage==='works'||stage==='bay')rooms[r.main]=SliceTown(api,r.main,null,true);
 const books={recruited:true},home=r.main;
 // An old town may be open while a particular front door is still locked.
 if(r.gate&&TrailGrowth.chapterOf(p)>city.chapter){
   for(const k of r.gate[0].split(' '))books[k]=true;
 }
 if(r.gate&&r.id==='lane'&&stage==='round')books.delivered=!!p.reunited||TrailGrowth.chapterOf(p)>8;
 const insideIds=new Set(Object.values(r.ends.room).map(end=>end[0]).filter(id=>id!==home&&rooms[id]));
 const entrances={chandlery:['chandlery'],supplies:['stores','shop'],kitchen:['house'],counter:['shop','workshop'],inn:['pantry','inn'],music:['shop'],lens:['dome'],paper:['paper'],ivoShop:['shop'],store:['store'],home:['home','door'],inside:['bill'],kitBoat:['outfitter']};
 let room=home,age=0,time=0;
 const site=()=>rooms[room],walk=TrailWalk(api,p,site,()=>site().scale||1),h=walk.hero;
 const extension={rooms,intro:()=>false,overlay(){},light(){},drawPet:ReturnView(api,p,{},0,{}).drawPet,
   people(id,cast){
     if(!api.flag('joined')&&!p.chapter2)for(let i=cast.length-1;i>=0;i--)if(cast[i].hero===2)cast.splice(i,1);
     if(id===home&&r.variant!=='snow'){
       for(const [j,[,x,y]] of site().stops.slice(0,3).entries()){
         if(j===1||!walk.open(x+61,y-14)||Math.hypot(x+61-h.x,y-14-h.y)<40)continue;
         cast.push({resident:(city.chapter+j)%5,x:x+61,y:y-14})
       }
     }
   },controls:()=>room===home?'Y   Map      X   World':'Y   Map      X   Outside'};
 const view=GroveScene(api,p,books,extension);
 const door=id=>rooms[home].stops.find(s=>entrances[id]?.includes(s[0]));
 function arrive(id,x,y,dir){
   room=insideIds.has(id)?id:home;
   age=0;walk.reset(x,y,dir);api.fx('door');api.checkpoint()
 }
 function outside(){
   const e=door(room)||r.ends.street.west;
   arrive(home,e[1],e[2],'S')
 }
 const old=saved?.part==='square'&&saved.id===r.id;
 if(old&&(saved.room===home||insideIds.has(saved.room)))room=saved.room;
 const [,x,y,,dir]=r.ends.street[side];
 if(old)walk.reset(saved.x,saved.y,saved.dir);else walk.reset(x,y,dir);
 function points(){
   const list=[];
   function add(a,id,label,action){
     if(!a)return;
     const [,x,y,reach,ax,ay]=a;
     list.push({id,label,x,y,ax,ay,reach:Math.min(64,reach),action})
   }
   if(room===home){
     for(const id of insideIds){
       const e=door(id);
       add(e,'visit_'+id,rooms[id].name,()=>{
         if(r.gate&&r.ends.room.west[0]===id&&!r.gate[0].split(' ').every(k=>books[k]))return api.localLine(city.name,r.gate[1]);
         arrive(id,...rooms[id].spawn,'N')
       })
     }
     if(r.id==='rill')add(site().stops.find(s=>s[0]==='fish'),'market','Trade at the fish stall',()=>api.book('shop'));
     const [u,v]=site().spawn;
     add(['out',u,v,59,u,v-24],'world','Leave '+city.name,exit)
   }else{
     const table=site().stops;
     const landing=table.find(s=>['out','leave','street','outside','innOut','return','down'].includes(s[0]))||table.at(-1);
     add(landing,'return',city.name,outside);
     if(site().desk)add(table[0],'trade','Trade',()=>api.book('shop'))
   }
   return list
 }
 function near(){
   return points().find(e=>Math.hypot(h.x-e.x,h.y-e.y)<=e.reach)
 }
 const goal=()=>room===home?'Explore '+city.name+'   ·   Y   Map   ·   X   World':'X   Return to '+city.name;
 return {
   get room(){return room},snapshot:()=>books,arrive,
   townSquare:()=>({id:r.id,part:'square',room,x:h.x,y:h.y,dir:h.dir}),
   chart:()=>({plan:site(),hero:h,points:points()}),place:()=>site().name,interior:()=>room!==home,
   state:()=>({state:'walk',room,name:site().name,x:h.x,y:h.y,dir:h.dir,near:near()?.id,targets:points().map(q=>[q.id,q.x,q.y]),monsters:[]}),
   tick(dt){age+=dt;time+=dt;walk.move(dt)},ambient(dt){time+=dt},
   key(k){if(k==='KeyX')return room===home?exit():outside();
     if(api.ok(k)){const point=near();if(point){walk.rest();point.action()}else api.tip(goal())}},
   pause(active){if(active)walk.rest()},busy:()=>!!near(),goal,
   draw(hidden){view.render({room,hero:h,party:walk.party(),near:near(),targets:points(),monsters:[],hidden,time,age})}
 }
};
