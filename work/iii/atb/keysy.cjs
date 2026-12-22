const fs=require('fs'),root=process.cwd(),vm=require('vm');
const {BellBattle}=require(root+'/combat/battle.js'),{TrailGrowth:G}=require(root+'/combat/growth.js');
const context={window:{},BellBattle,BellPaint:()=>({}),BellHUD:()=>({}),BellScene:()=>({emit(){},update(){}})};
vm.runInNewContext(fs.readFileSync('encounter.js','utf8'),context);
for(const id of ['tidebell','chorus']){
 const total=id==='chorus'?6:5;
 for(const combo of ['012','412','421','512','542','452','514','541','451','152','015','051','405','045','514']){
  const order=Array.from(combo).map(Number);
  if(order.some(k=>k>=total))continue;
  const p=G.restore();G.beginChapter(p);G.recruit(p);G.beginVoyage(p,3);G.join(p,4);if(total===6){G.beginVoyage(p,4);G.join(p,5)}
  for(let i=0;i<3;i++){
    if(G.active(p)[i]===order[i])continue;
    const slot=G.active(p).indexOf(order[i]);if(slot>=0)G.swap(p,slot);
    G.swap(p,i,order[i])
  }
  for(const targeting of [0,1]){
   const fight=context.window.SliceEncounter({mode:'wait',keys:new Set(),sound:{reset(){},cue(){},event(){}},bonuses:()=>G.bonuses(p)},id,false);
   for(let n=0;n<2000;n++){
    const s=fight.state();
    if(s.state==='win'||s.state==='loss'){console.log(id,combo,targeting,s.state,s.commands,s.party.join('/'),s.enemies.join('/'));break}
    if(s.state==='target'&&s.foe!==targeting)fight.key('KeyD');
    if(s.state==='command'||s.state==='target')fight.key('KeyE');
    fight.tick(.1)
   }
  }
 }
}
