const C=process.cwd();
const fs=require('fs'), vm=require('vm');
const {BellBattle}=require(C+'/combat/battle.js'), {TrailGrowth:G}=require(C+'/combat/growth.js');
const scope={BellBattle,window:{}, BellScene:()=>({emit(){},update(){}}),BellPaint:()=>({}),BellHUD:()=>({})};
vm.runInNewContext(fs.readFileSync('encounter.js','utf8'),scope);
for (const room of ['parasol','ray','postmaster']){
  for(const delay of [0,.5,1,1.5,2]){
   const p=G.restore();G.beginChapter(p);G.recruit(p);
   for(let n=3;n<=8;n++){G.beginVoyage(p,n);if(n<7)G.join(p,n+1)}
   p.reunited=room!=='parasol';
   const trial=scope.window.SliceEncounter({mode:delay?'active':'wait', keys:new Set(),sound:{cue(){},reset(){},event(){}},bonuses:()=>G.bonuses(p)},room);
   let left=0;
   for(let k=0;k<18000;k++){
      const s=trial.state();
      if(s.state==='win'||s.state==='loss'){console.log(room,delay,s.state,s.commands,s.party,s.enemies);break}
      if(s.state!=='command')left=0;else if(left++>=delay*60){trial.key('KeyE');left=0}
      trial.tick(1/60);
   }
  }
}
