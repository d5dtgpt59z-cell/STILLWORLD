// node tests/deep-rewards.cjs --json
// Check one-time dungeon chests, patrols, and the restored positions of
// equipped copies. The keyboard controller below only stubs drawing and audio.
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const {BellBattle:B}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const stats={orders:0,reloads:0,rejected:0,encounters:[],coins:{chests:0,patrols:0}};
const copy=p=>JSON.parse(JSON.stringify(p));
function reload(p){
 const serialized=copy(p);
 const loaded=G.restore(serialized);
 assert.deepEqual(serialized,p,'Restore changed its input');
 assert.deepEqual(loaded,p,'Checkpoint drift');
 assert.deepEqual(G.bonuses(loaded),G.bonuses(p));
 stats.reloads++;return loaded
}
function reject(p,fn){
 const before=copy(p);
 assert(!fn());assert.deepEqual(p,before);
 stats.rejected++
}
function* orders(list){
 if(!list.length){yield [];return}
 for(const k of list)for(const rest of orders(list.filter(x=>x!==k)))yield [k,...rest]
}
const returns={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
function next(p,n){
 if(n===2){assert(G.beginChapter(p));assert(G.recruit(p))}
 else {assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1))}
 if(n===8)p.reunited=true;
 for(const i of returns[n]||[])assert(G.recover(p,i));
 assert.equal(G.chapterOf(p),n)
}
function equipNewest(p,who){
 assert(G.equip(p,who,-1));
 const i=G.active(p).indexOf(who);
 const a=G.bonuses(p)[i];
 const slot=p.bag.length-1,stats=G.items[p.bag[slot]][3];
 assert(G.equip(p,who,slot));
 const b=G.bonuses(p)[i];
 for(const key of ['power','hp','guard','haste'])assert.equal(b[key]-a[key],stats[key]||0)
}
const pairings=new Set(),items=new Set(),names=new Set(),party=G.restore();
assert.deepEqual(Object.keys(G.deepLoot),Array.from({length:14},(_,i)=>String(i+2)));
for(let n=2;n<=15;n++){
 const {kind,label,enemies,chests,item,coins}=G.deepLoot[n];
 const cache=chests[0],cash=chests[1];
 assert.equal(kind,'deep'+n);assert.equal(B.rules.patrols[kind].chapter,n);
 assert.deepEqual(enemies,B.rules.rooms[kind]);
 assert.equal(label,enemies.map(x=>B.rules.foes[x].name).join(' & '));
 assert.equal(new Set(enemies).size,2);
 const pair=enemies.slice().sort().join('/');
 assert.notEqual(pair,'slag/whistle');assert(!pairings.has(pair));pairings.add(pair);
 for(const id of [cache.item,item]){
   assert(id>30&&!items.has(id)&&!names.has(G.items[id][0]));
   items.add(id);names.add(G.items[id][0])
 }
 reject(party,()=>G.takeDeep(party,n,0));
 reject(party,()=>G.award(party,kind));
 next(party,n);
 const boss=G.bosses[n-1][0];
 for(const permutation of orders([0,1,kind,boss])){
   let p=reload(party);
   for(const event of permutation){
     const cost=p.coins,old=p.xp,count=p.bag.length;
     if(event===0||event===1){
       assert(!G.hasDeep(p,n,event));assert.deepEqual(G.takeDeep(p,n,event),chests[event]);
       assert(G.hasDeep(p,n,event));reject(p,()=>G.takeDeep(p,n,event));
       assert.equal(p.coins-cost,event?cash.coins:0);assert.equal(p.xp,old);
       assert.equal(p.bag.length-count,event===0?1:0);
       if(event===0){assert.equal(p.bag.at(-1),cache.item);equipNewest(p,G.active(p)[0])}
     }else{
       const reward=G.award(p,event);
       assert.equal(reward.item,p.bag.at(-1));assert.equal(p.bag.length,count+1);
       assert.equal(reward.xp,p.xp-old);assert.equal(reward.coins,p.coins-cost);
       reject(p,()=>G.award(p,event));
       if(event===kind){
         assert.equal(reward.item,item);assert.equal(reward.xp,0);assert.equal(reward.coins,coins);
         assert.equal(reward.name,G.items[item][0]);assert.equal(reward.up,false);
         equipNewest(p,G.active(p)[1])
       }
     }
     p=reload(p)
   }
   stats.orders++
 }
 for(const id of [-1,'0','1',null,true,2,{},'toString'])reject(party,()=>G.takeDeep(party,n,id));
 for(const ch of [n-1,n+1,undefined,n+'.0',''+n,'__proto__'])reject(party,()=>G.takeDeep(party,ch,0));
 for(const slot of [boss,'deep'+(n+1),'voyageWild0','groveWild0','eastWild0'])reject(party,()=>G.award(party,kind,slot));
 reject(party,()=>G.award(party,boss,kind));
 stats.coins.chests+=cash.coins;stats.coins.patrols+=coins
}
assert.deepEqual(stats.coins,{chests:340,patrols:560});
for(const deep of [1,[],{2:true},{2:[4,true]},{2:{0:-1,1:'yes'}},{2:{0:2048,1:5}},{2:{0:'3',1:1}},{16:{0:3,1:true}}]){
 assert.deepEqual(G.restore({...party,deep}),party)
}
// A single file with earlier accessories, new purchases financed by deep
// rewards, all eight personal weapons, and every chapter transition.
let p=G.restore();
assert(G.award(p,'bridge'));assert(G.takeCopper(p,'spring'));assert(G.award(p,'stoker'));
assert(G.takeCopper(p,'badge'));assert(G.award(p,'mine'));
const gear={};
for(let n=2;n<=16;n++){
 next(p,n);
 if(n===2){
   for(const i of [0,1])assert.deepEqual(G.restore({...p,deep:{2:{0:p.copper[i?'spring':'badge']}}}),p);
   assert(G.buy(p,0,0));assert(G.buy(p,3,1))
 }
 if(n<16){
   const i=(n+1)%2;
   assert(G.takeDeep(p,n,i));assert(G.award(p,'deep'+n));assert(G.award(p,G.bosses[n-1][0]));
   assert(G.takeDeep(p,n,1-i));
   const hero=G.active(p).at(-1),slot=p.deep[n][0];
   assert(G.equip(p,hero,slot));gear[hero]=p.bag[slot]
 }
 if(n===7){
   assert(G.equip(p,0,-1,'weapon'));assert(G.sell(p,0));
   assert(G.buy(p,15,0))
 }
 if(n===13)for(let i=0;i<8;i++){
   assert(G.embark(p,i));p.quests[i].step=1;
   assert(G.award(p,'vow'+i));p.quests[i].step=3;p.quests[i].reply=i%2;
   assert(G.goBack(p));p=reload(p)
 }
 p=reload(p);
 for(const hero in gear)assert.equal(p.bag[p.gear[hero]],gear[hero]);
 assert.deepEqual(G.restore({...p,bag:[],coins:0,xp:0}),p)
}
assert.equal(Object.keys(p.deep).length,14);assert.equal(Object.keys(p.quests).length,8);
// The real ATB controller must expose the survivor even if the player
// selects the second target first. No direct edits to health or timers.
const scope={window:{},BellBattle:B,BellScene:()=>({emit(){},update(){}}),BellPaint:()=>({}),BellHUD:()=>({})};
vm.runInNewContext(fs.readFileSync(require.resolve('../encounter.js'),'utf8'),scope);
for(let n=2;n<=15;n++){
 const {kind,enemies}=G.deepLoot[n],p=G.restore();
 for(let j=2;j<=n;j++)next(p,j);
 const initial=copy(p);
 let count=0,settled=false,exposed=false;
 const f=scope.window.SliceEncounter({mode:'wait',grove:true,voyage:n,keys:new Set(),
   sound:{reset(){},cue(){},event(){}},bonuses:()=>G.bonuses(p),
   reward:id=>{count++;return G.award(p,id,kind)},done:q=>{settled=q.won}
 },kind);
 assert(f.goal().includes('expose'));
 for(let t=0;t<30*240;t++){
   const s=f.state();
   if(!exposed&&s.enemies.filter(h=>h>0).length===1){
     exposed=true;assert(s.marks[s.enemies.findIndex(h=>h>0)]>=2)
   }
   if(s.state==='command')f.key('KeyE');
   if(s.state==='target')f.key(s.foe===0&&s.enemies[1]>0&&n%2===0?'KeyD':'KeyE');
   if(s.state==='loss')assert.fail(kind+' lost shortcut battle');
   if(s.state==='win'&&s.ending>=1.25){
     const victory=reload(p);
     assert.equal(p.xp,initial.xp);
     assert.equal(s.reward.name,G.deepLoot[n].name);assert.equal(s.reward.coins,p.coins-initial.coins);
     assert.equal(s.reward.xp,0);assert.equal(count,1);
     f.tick(3);f.key('Digit1');assert.equal(f.state().state,'win');
     f.key('KeyE');assert(settled&&exposed);assert.deepEqual(p,victory);
     stats.encounters.push({chapter:n,kind,enemies,commands:s.commands,party:s.party});
     break
   }
   f.tick(1/30)
 }
 assert(settled&&count===1)
}
stats.passed=true;
console.log(JSON.stringify(stats,null,2));

