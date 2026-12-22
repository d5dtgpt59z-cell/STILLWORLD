'use strict';
// node tests/quest-growth.cjs [--json]
// Play the inventory and quest journal through their public APIs. As in the
// browser, the growth code reads ability names from the shared battle rules.
const assert=require('node:assert/strict');
const runtime=require('../combat/growth.js');
runtime.BellBattle=require('../combat/battle.js').BellBattle;
const {TrailGrowth:G,BellBattle:B}=runtime;
const {party,signatures,quests}=B.rules;
const report={early:[],unlocks:[],rewards:[],reloads:0,blocked:0,invalidSaves:0};
const copy=p=>JSON.parse(JSON.stringify(p));
function reload(p){
  const stored=copy(p),restored=G.restore(stored);
  assert.deepEqual(restored,p);
  assert.deepEqual(stored,p,'Restore mutated the original save');
  assert.deepEqual(G.bonuses(restored),G.bonuses(p));
  report.reloads++;
  return restored
}
function reject(p,act){
  const before=copy(p);
  assert(!act(),'An invalid action succeeded');
  assert.deepEqual(p,before,'A rejected action changed the party');
  report.blocked++
}
function battle(p,id,slot,coins){
  const old=p.coins,xp=p.xp,receipt=G.award(p,id,slot);
  assert(receipt&&!receipt.quest);
  assert.equal(receipt.coins,coins);
  assert.equal(p.coins,old+coins);
  assert.equal(p.xp,xp+receipt.xp);
  reject(p,()=>G.award(p,id,slot));
  report.early.push({slot,coins:receipt.coins,xp:receipt.xp})
}
const ids=Array.from({length:8},(_,i)=>i);
const first=23; // ID 22 is the last fitting sold before personal quests.
assert.equal(G.weapons.length,8);
assert.equal(G.wares[22].name,'Tower mail');
assert.equal(new Set(G.weapons.map(w=>w.name)).size,8);
let p=G.restore();
for(const i of ids)reject(p,()=>G.embark(p,i));
battle(p,'ray','eastWild0',20);
const old=copy(p);delete old.coins;delete old.steps;
assert.deepEqual(G.restore(old),{...p,earlyPoints:2});
assert(G.openHarbor(p));assert(G.joinPip(p));
battle(p,'bridge','bridge',40);
battle(p,'mine','mine',60);
assert(G.beginChapter(p));assert(G.recruit(p));
const reunions={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
for(let n=3;n<=16;n++){
  assert(G.beginVoyage(p,n));
  if(n<7)assert(G.join(p,n+1));
  for(const i of ids){
    const id='vow'+i;
    assert(!G.catalog(p).includes(first+i));
    if(n<=quests[id].chapter){
      reject(p,()=>G.embark(p,i));
      reject(p,()=>G.award(p,id))
    }
  }
  for(const i of reunions[n]||[]){
    assert(G.recover(p,i));
    assert(G.eligible(p,i))
  }
  for(const i of ids){
    const available=quests['vow'+i].chapter;
    assert.equal(!!G.eligible(p,i),n>=available);
    if(n===available){
      const trial=copy(p);
      assert(G.embark(trial,i));
      assert.equal(G.active(trial)[0],i);
      assert(G.goBack(trial));
      report.unlocks.push({hero:party[i][0],chapter:n})
    }
  }
}
for(const i of [-1,8,1.5,'2',null])reject(p,()=>G.embark(p,i));
for(const id of ['vow','vow00','vow8','vow-1',null])reject(p,()=>G.award(p,id));

// Start with a real pre-quest inventory. Move a weapon, armor and accessory
// between two equipped heroes, then carry the nondefault lineup into a trip.
for(const [id,who] of [[0,0],[1,1],[3,0],[4,1],[6,undefined]])assert(G.buy(p,id,who));
assert(G.equip(p,0,0));assert(G.equip(p,1,1));
for(const kind of ['weapon','armor','gear']){
  const [a,b]=p[kind];
  assert(G.equip(p,1,a,kind));assert.deepEqual(p[kind].slice(0,2),[b,a])
}
for(const slot of [0,1,2])assert(G.swap(p,slot,slot+5));
assert.deepEqual(G.active(p),[5,6,7]);
assert(!p.trip&&!p.quests);
p=reload(p);
const legacy=copy(p);
const initialXP=p.xp,initialSteps=p.steps,initialPoints=G.points(p);

// Use a different order than the roster. Every temporary fitting is bought
// before a prize and sold after, so the sale shifts the prize's pack slot.
for(const i of [3,7,2,4,0,6,1,5]){
  const id='vow'+i,other=(i+1)%8,home=G.active(p),weapon=G.weapons[i],ware=first+i;
  assert.equal(weapon.owner,i);assert.equal(G.wares[ware],weapon);
  reject(p,()=>G.buy(p,ware,i));
  assert(G.canBuy(p,ware));
  reject(p,()=>G.award(p,id));
  assert(G.embark(p,i));assert.deepEqual(p.trip.home,home);
  const companions=home.filter(n=>n!==i).slice(0,2);
  assert.deepEqual(G.active(p),[i,...companions]);
  assert.equal(G.bonuses(p)[0].hero,i);
  assert(!G.reserves(p).includes(i));
  const substitute=G.reserve(p);
  reject(p,()=>G.swap(p,0,substitute));
  reject(p,()=>G.swap(p,1,i));
  assert(G.swap(p,1,substitute));
  assert.equal(G.active(p)[1],substitute);
  reject(p,()=>G.embark(p,other));
  reject(p,()=>G.award(p,id));
  Object.assign(p.quests[i],{opened:true,map:{x:588+i,y:432,work:[1,0]}});
  p=reload(p);
  assert(G.goBack(p));assert.deepEqual(G.active(p),home);
  assert(G.embark(p,i));
  assert.deepEqual(p.quests[i].map.work,[1,0]);
  p.quests[i].step=1; // The field calls solved().
  p=reload(p);
  assert(G.goBack(p));
  reject(p,()=>G.award(p,id));
  assert(G.embark(p,i));assert.equal(p.quests[i].step,1);
  reject(p,()=>G.award(p,id,'vow'+other));
  reject(p,()=>G.award(p,'vow'+other));
  reject(p,()=>G.award(p,'ray',id));
  reject(p,()=>G.award(p,id,'voyageWild0'));
  const wrongLead=copy(p);wrongLead.lineup.reverse();
  reject(wrongLead,()=>G.award(wrongLead,id));

  const wallet=p.coins,slot=p.pack.length;
  assert(G.buy(p,0));assert.equal(p.coins,wallet-40);
  assert(!G.stats(p,i).signature);
  const oldBag=copy(p.bag),before=p.coins,lv=G.level(p.xp);
  const receipt=G.award(p,id);
  assert.deepEqual(receipt,{quest:true,name:weapon.name,ability:signatures[i].name,
    xp:0,coins:0,old:initialXP,total:initialXP,level:lv,up:false,
    next:G.thresholds[lv]||0,base:G.thresholds[lv-1]});
  assert.equal(p.xp,initialXP);assert.equal(p.coins,before);
  assert.equal(p.steps,initialSteps);assert.equal(G.points(p),initialPoints);
  assert.deepEqual(p.bag,oldBag);
  assert.equal(p.clears[id],id);assert.equal(p.quests[i].step,2);
  assert.equal(p.trades.at(-1),ware+1);
  assert.equal(p.weapon[i],slot+1);assert.equal(p.pack[slot+1],ware);
  assert.equal(G.bonuses(p)[0].signature,true);
  reject(p,()=>G.award(p,id));reject(p,()=>G.goBack(p));
  p=reload(p);
  reject(p,()=>G.award(p,id));
  p.quests[i].reply=i%2;
  p=reload(p);
  p.quests[i].step=3;delete p.quests[i].map; // Ending acknowledged.
  assert(G.goBack(p));assert.deepEqual(G.active(p),home);
  reject(p,()=>G.goBack(p));reject(p,()=>G.embark(p,i));
  reject(p,()=>G.award(p,id));

  // Trading a bound weapon directly or as a swap's return item is illegal.
  // An ordinary fitting stays transferable, even to the prize's owner.
  reject(p,()=>G.equip(p,other,slot+1,'weapon'));
  reject(p,()=>G.equip(p,i,slot+1,'armor'));
  reject(p,()=>G.sell(p,slot+1));
  const fitted=G.stats(p,i),previous=p.weapon[other];
  assert(G.equip(p,other,slot,'weapon'));
  assert(G.equip(p,i,slot,'weapon'));
  assert.equal(p.weapon[other],-1);
  reject(p,()=>G.sell(p,slot));
  reject(p,()=>G.sell(p,slot+1));
  assert(G.equip(p,i,-1,'weapon'));
  const bare=G.stats(p,i);
  assert(bare.signature);
  for(const stat of ['power','haste'])assert.equal(fitted[stat]-bare[stat],weapon.stats[stat]);
  assert(G.equip(p,other,previous,'weapon'));
  assert(G.equip(p,i,slot+1,'weapon'));
  assert(G.sell(p,slot));
  assert.equal(p.coins,wallet-20);assert.equal(p.weapon[i],slot);
  assert.equal(p.pack[slot],ware);assert.equal(p.trades.at(-1),-slot-1);
  p=reload(p);
  assert.equal(p.pack.filter(n=>n===ware).length,1);
  assert.deepEqual(G.stats(p,i),fitted);
  assert(G.swap(p,0,G.reserve(p)));assert(G.swap(p,0,home[0]));
  report.rewards.push({id,hero:party[i][0],weapon:receipt.name,ability:receipt.ability,
    xp:receipt.xp,coins:receipt.coins,step:p.quests[i].step})
}
assert.equal(Object.keys(p.quests).length,8);
for(const i of ids){
  assert.equal(p.pack[p.weapon[i]],first+i);
  assert.equal(p.quests[i].reply,i%2);
  assert(G.stats(p,i).signature)
}
p=reload(p);

// The save needs all three records in agreement. An inventory value alone,
// a partial journal or a victory flag alone must never mint a prize.
const won=copy(legacy);
assert(G.embark(won,0));won.quests[0].step=1;
assert(G.award(won,'vow0'));
function damaged(change){
  const saved=copy(won);change(saved);
  report.invalidSaves++;
  return G.restore(saved)
}
for(const change of [
  s=>{delete s.quests},s=>{delete s.clears.vow0},s=>{s.clears.vow0='vow1'},
  s=>{s.trades.pop()},s=>{s.trades[s.trades.length-1]++},
  ...[1,2.5,'2',4].map(step=>s=>{s.quests[0].step=step})
]){
  const restored=damaged(change);
  assert(!restored.clears.vow0);
  assert(!restored.pack.includes(first));
  assert(!G.stats(restored,0).signature);
  assert.equal(restored.coins,legacy.coins);
  assert.equal(restored.xp,legacy.xp);
  assert(!restored.quests?.[0]||restored.quests[0].step<2)
}
assert.deepEqual(damaged(s=>{
  s.trades.push(s.trades.at(-1));s.pack.push(first);s.coins+=5000;s.xp+=1000
}),won);
const falseOwner=damaged(s=>{
  s.weapon[1]=s.weapon[0];s.weapon[0]=-1
});
assert.equal(falseOwner.weapon[1],-1);
assert.equal(falseOwner.weapon[0],-1);
assert(G.stats(falseOwner,0).signature);
assert(!G.stats(falseOwner,1).signature);

// A damaged home lineup or lost trip cannot strand an earned ending.
// Resuming it must preserve the prize and withhold any further payout.
for(const change of [s=>{delete s.trip},s=>{s.trip.home=[1,1,2]},s=>{s.trip.i=99}]){
  const pending=damaged(change),home=G.active(pending);
  assert(!pending.trip);
  assert.equal(pending.quests[0].step,2);
  assert(G.embark(pending,0));
  reject(pending,()=>G.award(pending,'vow0'));
  reject(pending,()=>G.goBack(pending));
  pending.quests[0].step=3;pending.quests[0].reply=0;
  assert(G.goBack(pending));
  assert.deepEqual(G.active(pending),home);
  reload(pending)
}
assert.deepEqual(G.restore(copy(legacy)),legacy);
report.passed=true;
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else console.log('Personal quest growth passed for '+report.rewards.length+' travelers. '+
  report.reloads+' restores, '+report.invalidSaves+' damaged saves, '+report.blocked+' actions rejected.');
