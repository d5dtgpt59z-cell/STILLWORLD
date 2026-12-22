const {BellBattle}=require('../../../outputs/STILLWORLD-Battle-System/battle.js');
const assert=require('node:assert/strict');
const by={};let total=0,updates=0;
for(let seed=1;seed<=500;seed++){
 const id=seed&1?'bridge':'mine', mode=seed&2?'wait':'active';
 const trace=[];
 let finished=0;
 let u=seed,roll=()=>(u=Math.imul(u,1664525)+1013904223>>>0)/4294967296;
 const g=BellBattle(mode,(kind,a,s)=>{
   if(kind==='end')finished++;
   if(kind==='begin')trace.push([a.actor,a.key,a.target,a.foe]);
 },id),{s}=g;
 for(let frame=0;!s.result&&frame<12000;frame++){
   updates++;
   if(g.canAct()){
     if(s.ready.length>1&&roll()<.2)assert(g.cycle(s.ready.at(-1)));
     const p=s.team[s.actor];
     assert(p.hp>0);
     const acts=g.list().map((c,i)=>!c.disabled&&i).filter(k=>k!==false);
     assert(acts.includes(0));
     const act=acts[Math.floor(roll()*acts.length)];
     const targets=act===3?s.team.filter(p=>p.hp<p.max):
                   act===0||act===1&&p.skill==='map'?s.enemies.filter(e=>e.hp&&(act!==1||!e.mark)):[null];
     if(!targets.length){console.log('empty legal targets',s,act);throw Error('empty legal targets')}
     const target=targets[Math.floor(roll()*targets.length)]?.i;
     if(roll()<.23 && !g.choose(act,target)){
        console.log('rejected',seed,trace,s,act,target);
        throw Error('rejected legal choice')
     }
   }
   g.tick(.05+roll()*.18);
   if(s.actor!==-1)assert(s.ready.includes(s.actor));
   assert(new Set(s.ready).size===s.ready.length);
   for(let p of s.team){
     if(!p.hp)assert(!s.ready.includes(p.i));
     assert(p.hp>=0&&p.hp<=p.max&&p.time>=0&&p.time<=1)
   }
   for(let e of s.enemies){
      assert(e.hp>=0&&e.hp<=e.max&&e.time>=0&&e.time<=1)
      if(!s.action&&e.hp>0&&!s.result&&e.intent.target>=0&&s.team[e.intent.target].hp<=0){
        console.error('stale',seed,trace,e,s);
        throw Error('stale intent')
      }
   }
 }
 assert(s.result&&finished===1);
 assert((s.result==='loss')===s.team.every(p=>!p.hp));
 assert((s.result==='win')===s.enemies.every(e=>!e.hp));
 let key=mode+' '+id+' '+s.result; by[key]=(by[key]||0)+1;
 total++
}
console.log({total,updates,by})
