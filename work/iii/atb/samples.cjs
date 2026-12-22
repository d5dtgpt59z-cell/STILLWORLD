const fs=require('fs'),root=process.cwd(),vm=require('vm');
const {BellBattle}=require(root+'/combat/battle.js'),{TrailGrowth:G}=require(root+'/combat/growth.js');
const context={window:{},BellBattle,BellPaint:()=>({}),BellHUD:()=>({}),BellScene:()=>({emit(){},update(){}})};
vm.runInNewContext(fs.readFileSync('encounter.js','utf8'),context);
for(const id of ['tidebell','chorus']){
 for(const combo of (id==='tidebell'?['412']:['542','452','514','541','451','405','045'])){
  const order=Array.from(combo).map(Number);
  for(const XP of [false,true])for(const gear of [false,true]){
  const p=G.restore();G.beginChapter(p);G.recruit(p);G.beginVoyage(p,3);G.join(p,4);G.beginVoyage(p,4);G.join(p,5);
  for(let i=0;i<3;i++){
    if(G.active(p)[i]===order[i])continue;
    const slot=G.active(p).indexOf(order[i]);if(slot>=0)G.swap(p,slot);
    G.swap(p,i,order[i])
  }
  if(XP)for(const k of ['echo','ray','coffin'])G.award(p,k);
  G.train(p,5,1);G.train(p,4,1);
  if(gear)G.buy(p,id==='tidebell'?7:9,order[0]);
   const fight=context.window.SliceEncounter({mode:'wait',keys:new Set(),sound:{reset(){},cue(){},event(){}},bonuses:()=>G.bonuses(p)},id,false);
   for(let n=0;n<2000;n++){
    const s=fight.state();
    if(s.state==='win'||s.state==='loss'){console.log(id,combo,XP?'xp':'--',gear?'gear':'----',s.state,s.commands,s.party.join('/'),s.enemies.join('/'));break}
    if(s.state==='command'||s.state==='target')fight.key(s.commands===0&&s.actor===0&&s.links[0]&&s.state==='command'?'Digit5':'KeyE');
    fight.tick(.1)
   }
  }
 }
}
