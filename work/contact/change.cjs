const fs=require('fs')
let s=fs.readFileSync('world/travel.js','utf8').replace(/ const roll=.*\n let until=.*\n/,'')
s=s.replace(/ \/\/ Distance schedules[\s\S]*? function refresh\(\)\{/, ` // Patrol homes belong to the map. Walking, reloading and changing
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
 function refresh(){`)
s=s.replace('h.patrols=patrols.filter','h.patrols=flying()||afloat()?[]:patrols.filter').replace('if(visitor&&!flying()&&visitor.sea===afloat()){','for(const visitor of routes)if(nearby(visitor)){').replace('rest();until=Math.max(until,80);','rest();').replace('if(flying()||visitor&&visitor.sea!==afloat())visitor=null;','for(const r of routes)r.ai.reset();').replace(/     if\(!flying\(\)\)until-=.*\n/,'')
s=s.replace(/   if\(visitor\)\{[\s\S]*?   if\(travelled/, `   for(const r of routes){
     if(!nearby(r))continue;
     const {mob,ai}=r;
     const hero={x:mob.x+delta(h.x-mob.x/5,W)*5,y:mob.y+delta(h.y-mob.y/5,H)*5};
     if(ai.step(dt,hero,[mob],!!here())){
       r.cleared=true;rest();refresh();commit();api.roam(mob.kind);return true
     }
   }
   refresh();
   if(travelled`).replace('heading:h.heading,until,local','heading:h.heading,local').replace('     refresh();\n     if(hit){encounter','     if(hit){encounter')
fs.writeFileSync('world/travel.js',s)
let g=fs.readFileSync('game.js','utf8').replace('    ·    E   Fight    ·    Avoid contact','    ·    Avoid contact').replace(' else if(!travel&&!combat&&ok(k)&&wild?.active())engage(wild.active());\n','')
fs.writeFileSync('game.js',g)
