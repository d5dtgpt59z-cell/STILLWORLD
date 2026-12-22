// Distance, legacy counters and the map seam must never start a battle.
const assert=require('node:assert/strict');
global.window=global;
require('../roaming.js');require('../world/land.js');require('../world/travel.js');
for(const mode of ['foot','mount','boat','air'])for(const fps of [14,20,60,120]){
 const sea=mode==='boat',pilot=sea||mode==='air';
 function route(y,until,avoid){
   const keys=new Set([pilot?'KeyW':'KeyD','ShiftLeft']);
   let fights=0,seen=false;
   const api={keys,flag:()=>false,step(){},checkpoint(){},live(){},roam(){assert(seen);fights++}};
   const map={pts:[],dry:()=>!sea,index:()=>0,rock:[0]};
   const g=WorldJourney(api,{}, {chapter:9,stage:'soundings'},null,map,null,{x:857,y,heading:Math.PI/2,mode,until});
   assert(!('until' in g.bookmark()));
   for(let j=0;j<fps*3&&!fights;j++){
     const p=g.status().patrols.find(q=>q.slot==='survey0');
     if(p)seen=true;
     if(avoid&&p&&p.alert){keys.clear();keys.add(pilot?'KeyS':'KeyA')}
     g.tick(1/fps)
   }
   return fights
 }
 for(const counter of [.01,399]){
   assert.equal(route(12,counter,false),0);
   assert.equal(route(-38,counter,true),0);
   assert.equal(route(-38,counter,false),mode==='air'?0:1,mode+' '+fps)
 }
}
console.log('Contact, avoidance, legacy saves and world wrap passed at 14/20/60/120 fps')
