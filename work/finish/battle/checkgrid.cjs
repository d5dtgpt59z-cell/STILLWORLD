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
 const s=g.s,actor=s.team[s.actor],commands=g.list(),hero=actor.hero,e=s.boss;
 const weak=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
 if(e.hp<=actor.strength)return [0,e.i];
 const {guard,mend,area,haste}=policy;
 const protect=guard&&!commands[2].disabled&&s.threat.target===s.actor&&
   ['weigh','tug','shelter','deadbolt','recall','express'].includes(s.threat.key);
 if(weak.hp<=mend&&!commands[3].disabled&&(!protect||!weak.hp))return [3,weak.i];
 if(protect||s.threat.area&&e.time>=area&&!commands[2].disabled)return [2];
 if(!commands[1].disabled){
   if(hero===6)return [1,e.i];
   if(hero===7)return s.imprint.damage>actor.strength?[1,e.i]:[0,e.i];
   if(hero===1)return [1,e.i];
   if(hero!==5||e.time>haste)return [1]
 }
 return [0,e.i]
}
const policies=[
 {guard:false,mend:76,area:1,haste:.7},
 {guard:true,mend:76,area:1,haste:-1},
 {guard:true,mend:40,area:.6,haste:.24},
 {guard:true,mend:40,area:.4,haste:.5},
 {guard:true,mend:90,area:.6,haste:.24},
];
for(const id of encounters)for(const mode of ['wait','active']){
 const p=journey(id),n=p.recovered.length,failed=[];
 const row={id,mode,wins:0,policies:policies.map(()=>0),min:Infinity,max:0};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   if(i===j||i===k||j===k)continue;
   p.lineup=[i,j,k];
   for(let policy=0;policy<policies.length;policy++){
     const g=Battle(mode,()=>{},id,G.bonuses(p)),s=g.s;
     let delay=0;
     for(let frame=0;frame<6000&&!s.result;frame++){
       if(!g.canAct())delay=0;
       else if(++delay>=7){assert(g.choose(...tactic(g,policies[policy])));delay=0}
       g.tick(.05)
     }
     assert(s.result);
     if(s.result==='loss'&&policy<policies.length-1)continue;
     if(s.result==='loss'){failed.push([i,j,k].join('')+'/'+s.boss.hp);break}
     row.wins++;row.policies[policy]++;
     row.min=Math.min(row.min,s.commands);row.max=Math.max(row.max,s.commands);
     break
   }
 }
 console.log(JSON.stringify(row),failed.length,failed.slice(0,30).join(' '))
}
