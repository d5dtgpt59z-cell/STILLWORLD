const fs=require('fs'),vm=require('vm');
const {BellBattle}=require(process.cwd()+'/combat/battle.js'),{TrailGrowth:G}=require(process.cwd()+'/combat/growth.js');
const scope={window:{},BellBattle,BellPaint:()=>({}),BellHUD:()=>({}),BellScene:()=>({update(){},emit(){}})};
vm.runInNewContext(fs.readFileSync('encounter.js','utf8'),scope);
for(const start of [5,6,7])for(const active of [start,7]){
 let p=G.restore();G.beginChapter(p);G.recruit(p);
 for(let n=3;n<=active;n++){G.beginVoyage(p,n);if(n<7)G.join(p,n+1)}
 const lead=start===5?6:7;
 G.swap(p,0,lead);G.swap(p,1,lead-2);G.train(p,lead,1);G.buy(p,2*active+1,lead);
 for(const id of ['parasol','ray','coffin','trawl','winch','watch','clerk','escort','governor']){
 const api={mode:'wait',grove:true,voyage:active,keys:new Set(),sound:{reset(){},cue(){},event(){}},bonuses:()=>G.bonuses(p),done(){},reward:()=>({})};
 const f=scope.window.SliceEncounter(api,id,false);
 for(let n=0;n<5000;n++){
 const s=f.state();
 if(s.state==='target'){
   if(s.foe===0&&s.enemies[1]>0)f.key('KeyD');
   f.key('KeyE')
 }else if(s.state==='command'){
   const hero=s.heroes[s.actor];
   if(!s.commands)f.key('Digit5');
   else if(s.tonics&&s.party.some(v=>v<=67))f.key('Digit4');
   else if(!s.disabled[1]&&(['noll','hush','orrik','pip'].includes(hero)||hero==='vesper'&&s.enemyTimes[0]>.24))f.key('Digit2');
   else f.key('Digit1')
 }else if(s.state==='win'||s.state==='loss')break;
 f.tick(.05)
 }
 const result=f.state();console.log(start,active,id,result.state,result.commands,result.party,result.tonics)
 }
}
