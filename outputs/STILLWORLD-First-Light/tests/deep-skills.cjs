const assert=require('node:assert/strict');
const {BellBattle}=require('../combat/battle.js');
for(let hero=0;hero<8;hero++){
 const p=[{hero,hp:500}];p.fieldSize=1;p.chapter=14;
 const g=BellBattle('wait',()=>{},'coffin',p);
 assert(!g.ultimate());assert(g.choose(0));
 for(let i=0;i<1500&&!g.canAct();i++)g.tick(.05);
 assert(g.ultimate());const {title}=g.s.action;
 for(let i=0;i<1500&&!g.canAct()&&!g.s.result;i++)g.tick(.05);
 assert(g.s.team[0].spent&&!g.ultimate());assert(g.s.best>=3*g.s.team[0].strength);
 console.log(hero,title,g.s.best)
}
for(const id of ['brine','kindle']){
 const p=[{hero:0}];p.fieldSize=1;p.pets=[{id,rank:3,evolved:true}];
 const g=BellBattle('wait',()=>{},'coffin',p);
 assert(g.summon(0));
 for(let j=0;j<60;j++)g.tick(.05);
 assert(id==='brine'?g.s.team[0].ward>0:g.s.boss.hp<g.s.boss.max);
 assert(!g.summon(0));console.log(id,'OK')
}
