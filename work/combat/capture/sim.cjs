const {BellBattle}=require('../../../outputs/STILLWORLD-Battle-System/battle.js');
for(const id of ['bridge','mine']){
 let f=0;
 const start=id==='bridge'?2.15:20.1;
 const cues=id==='bridge'?[[3.1,1],[5.55,1],[8.75,1],[15.2,0]]:[[21.92,0],[24.94,1],[28.60,0]];
 let game=BellBattle('wait',(event,data,state)=>console.log((f/60).toFixed(3),id,event,data.key ?? data.damage ?? data.i??'',state.enemies.map(e=>e.hp)),id);
 for(f=Math.round(start*60);f<=(id==='bridge'?16.4:34)*60;f++){
  if(cues.length&&f===Math.round(cues[0][0]*60)){
   let k=cues.shift()[1],b=game.choose(k,id==='bridge'?0:1);
   if(!b)console.log('invalid',f/60,k,game.s.actor,game.s.enemies.map(e=>e.hp));
  }
  game.tick(1/60)
 }
}
