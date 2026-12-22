'use strict';
const assert=require('node:assert/strict');
const {BellBattle:Battle}=require(process.cwd()+'/combat/battle.js');
const {TrailGrowth:G}=require(process.cwd()+'/combat/growth.js');
const encounters=['leviathan','briar','diver','conductor','bailiff','sentinel','archive'];
function journey(id,trained=false){
 const p=G.restore(),chapter=9+encounters.indexOf(id);
 assert(G.beginChapter(p));assert(G.recruit(p));
 for(let n=3;n<=chapter;n++){
   assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1));
   for(const i of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]})[n]||[])assert(G.recover(p,i))
 }
 if(trained){
   for(const k of ['bridge','mine','warden','grove','latch','tidebell','winch','clerk','governor','postmaster'])assert(G.award(p,k));
   for(const i of G.active(p))for(const j of [0,1,2])assert(G.train(p,i,j));
   assert(G.buy(p,15,0));assert(G.buy(p,16,2));assert(G.buy(p,6));
 }
 return G.restore(p)
}
function tactic(g,policy){
 const {delay,mend,aoe,haste,urgency}=policy;const s=g.s,actor=s.team[s.actor],commands=g.list(),hero=actor.hero,e=s.boss;
 const weak=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
 if(e.hp<=actor.strength)return [0,e.i];
 const targets=s.threat.target===s.actor,critical=weak.hp<=mend;
 if(!commands[3].disabled&&(critical||!weak.hp)&&(s.actor!==s.threat.target||!weak.hp))return [3,weak.i];
 if(!commands[2].disabled&&targets&&['weigh','tug','shelter','deadbolt','recall','express'].includes(s.threat.key))return [2];
 if(!commands[2].disabled&&s.threat.area&&actor.hp<=aoe&&e.time>=urgency)return [2];
  if(!commands[1].disabled){
   if(hero===6)return [1,e.i];
   if(hero===7)return s.imprint.damage>actor.strength?[1,e.i]:[0,e.i];
   if(hero===1)return e.mark?[0,e.i]:[1,e.i];
   if(hero!==5||e.time>haste)return [1]
 }
 return [0,e.i]
}
const id='archive',p=journey(id),mode='active';
for(const delay of [7]) {
 const rows=[];
 const parties=['154','417','451','514','541'];
 for(const mend of [40,50,60,70,80,90,100,110,120,130,140])for(const aoe of [0,35,75,100,125,230])for(const urgency of [0,.4,.6,.75,.9])for(const haste of [.24,.5,.7,1]){
   let won=[];
   for(let a of parties){
     p.lineup=Array.from(a,Number);
     const g=Battle(mode,()=>{},id,G.bonuses(p)),s=g.s;
     let count=0;
     for(let frame=0;frame<5200&&!s.result;frame++){
       if(!g.canAct())count=0;
       else if(++count>=delay){assert(g.choose(...tactic(g,{delay,mend,aoe,haste,urgency})));count=0}
       g.tick(.05)
     }
     if(s.result==='win')won.push(a);
   }
   if(won.length===parties.length){console.log({delay,mend,aoe,haste,urgency});process.exit()}
   rows.push({won,delay,mend,aoe,haste,urgency});
 }
 const left=new Set(parties);while(left.size){const score=r=>r.won.filter(a=>left.has(a)).length,best=rows.sort((a,b)=>score(b)-score(a))[0];if(!score(best))break;console.log(best);best.won.forEach(a=>left.delete(a))}
}
