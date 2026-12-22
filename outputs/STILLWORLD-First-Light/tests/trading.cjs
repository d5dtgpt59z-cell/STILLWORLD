'use strict';
// Run with node tests/trading.cjs. No browser, local storage or game hooks.
const assert=require('node:assert/strict');
const {TrailGrowth:G}=require('../combat/growth.js');
const {BellBattle}=require('../combat/battle.js');
const snapshot=p=>JSON.parse(JSON.stringify(p));
const report={reloads:0,lineups:0,links:0,flasks:0,legacy:0,blocked:0};
function reload(p){
 const copy=G.restore(snapshot(p));
 assert.deepEqual(copy,p);
 report.reloads++;
 return copy
}
function reject(p,act){
 const before=snapshot(p);
 assert(!act());assert.deepEqual(p,before);report.blocked++
}
function makeParty(){
 const p=G.restore();assert(G.beginChapter(p));assert.equal(p.coins,65);
 assert(G.recruit(p));return p
}
const sources={ferry:25,lostPost:45,pantry:35,cache:60,names:35};
const oldRoute={eastWild0:'ray',eastWild1:'parasol',eastWild2:'coffin',
 bridge:'bridge',northWild0:'ray',northWild1:'coffin',mine:'mine'};
{
 const p=G.restore();
 reject(p,()=>G.recruit(p));reject(p,()=>G.buy(p,0,1));
 reject(p,()=>G.swap(p,0));reject(p,()=>G.train(p,3,0));reject(p,()=>G.equip(p,3,0));
 for(const [key,kind] of Object.entries(oldRoute)){
   assert(G.award(p,kind,key));
   assert(G.equip(p,1,p.bag.length-1));
   // Original chapter saves had no economy fields.
   const old=snapshot(p);delete old.coins;
   assert.deepEqual(G.restore(old),p);report.legacy++
 }
 assert.equal(p.coins,200);
 assert(G.train(p,0,1));assert(G.beginChapter(p));
 assert.equal(p.coins,265);assert.deepEqual(p.skills,[2,0,0]);
 reject(p,()=>G.beginChapter(p));reject(p,()=>G.swap(p,1));
 assert(G.recruit(p));reject(p,()=>G.recruit(p));
 assert.deepEqual(p.skills,[2,0,0,0]);assert.deepEqual(p.gear,[-1,9,-1,-1]);
 for(const [key,value] of Object.entries(sources)){
   reject(p,()=>G.grant(p,key,value+1));assert(G.grant(p,key,value));
   reject(p,()=>G.grant(p,key,value))
 }
 reject(p,()=>G.grant(p,'unknown',200));
 for(const [j,kind] of ['coffin','ray','parasol','ray'].entries()){
   assert.equal(G.award(p,kind,'groveWild'+j).coins,20);
   reject(p,()=>G.award(p,kind,'groveWild'+j))
 }
 reject(p,()=>G.award(p,'mine','groveWild0'));
 reject(p,()=>G.award(p,'coffin','groveWild4'));
 for(const [kind,value] of [['grove',40],['warden',60]]){
   assert.equal(G.award(p,kind).coins,value);reject(p,()=>G.award(p,kind))
 }
 assert.equal(p.coins,645);
 assert.equal(p.xp,639);assert.equal(G.level(p.xp),9);assert.equal(G.points(p),3);
 assert(G.equip(p,3,p.bag.length-1));
 assert.equal(G.stats(p,3).guard,12);assert.equal(G.stats(p,3).hp,68);
 for(const j of [0,2,4])assert(G.train(p,3,j));
 reject(p,()=>G.train(p,3,1));
 assert.equal(G.stats(p,3).split,15);assert.equal(G.stats(p,3).hp,92);
 assert.equal(G.stats(p,3).haste,10);
 const forged=snapshot(p);
 Object.assign(forged,{coins:999999,stock:999999,pack:[1,1,1],bag:[0,0,0],xp:0,lineup:[3,3,3],
   trades:[-1,1],armor:[0,1,2,-1],weapon:[0,1,2,-1]});
 assert.deepEqual(G.restore(forged),p);
 reload(p)
}
// A fresh Underbough start can still buy an upgrade and two flasks with the entry purse.
{
 const p=makeParty();assert(G.buy(p,0,3));assert.equal(p.coins,25);
 assert.equal(G.stats(p,3).power,8);reject(p,()=>G.buy(p,5,0));
 assert(G.buy(p,6));assert(G.buy(p,6));assert.equal(p.stock,2);
 reject(p,()=>G.buy(p,6));assert(G.grant(p,'pantry',35));assert(G.buy(p,6));
 reject(p,()=>G.buy(p,6));
 assert(G.swap(p,0));const g=BellBattle('wait',undefined,'bridge',G.bonuses(reload(p)));
 assert.equal(g.s.tonics,7);assert.equal(g.s.team[0].strength,56);
 report.flasks=p.stock
}
// Duplicate physical items are individually tradable. Removing a lower slot
// cannot make a different hero lose a weapon or wear the wrong piece of armor.
{
 const p=makeParty();
 for(const key of Object.keys(sources))G.grant(p,key);
 assert(G.buy(p,0,0));assert(G.buy(p,3,1));assert(G.buy(p,0,2));
 assert(G.buy(p,4,3));assert(G.buy(p,1,0));
 assert.equal(p.coins,15);assert.deepEqual(p.weapon,[4,-1,2,-1]);
 assert.deepEqual(p.armor,[-1,1,-1,3]);
 reject(p,()=>G.sell(p,1));reject(p,()=>G.sell(p,2));reject(p,()=>G.sell(p,-1));
 reject(p,()=>G.equip(p,2,4,'armor'));
 assert(G.sell(p,0));assert.equal(p.coins,35);
 assert.deepEqual(p.weapon,[3,-1,1,-1]);assert.deepEqual(p.armor,[-1,0,-1,2]);
 assert(G.equip(p,1,2,'armor'));assert.deepEqual(p.armor,[-1,2,-1,0]);
 assert.equal(G.stats(p,1).guard,12);assert.equal(G.stats(p,3).hp,32);
 assert(G.equip(p,0,-1,'weapon'));assert(G.sell(p,3));
 assert.equal(p.coins,67);assert.equal(G.stats(p,0).haste,0);
 reload(p)
}
// Exercise every reachable permutation using the same swap operation as K.
{
 const p=makeParty();
 for(let j=0;j<4;j++)assert(G.train(p,j,1));
 assert(G.buy(p,1,2));assert(G.grant(p,'cache'));assert(G.buy(p,3,3));
 const queue=[p],seen=new Set();
 for(const state of queue){
   const order=G.active(state);
   if(seen.has(order.join()))continue;
   seen.add(order.join());report.lineups++;
   const b=G.bonuses(reload(state));
   assert.deepEqual(b.map(a=>a.hero),order);
   const team=BellBattle('wait',undefined,'mine',b).s.team;
   for(const [slot,hero] of order.entries()){
     const partner=order.indexOf(G.links[hero].with),base=BellBattle.rules.party[hero];
     assert.equal(team[slot].name,base[0]);assert.equal(team[slot].max,base[1]+8+(hero===3?24:0));
     assert.equal(team[slot].strength,base[3]+1+(hero===2?6:0));
     if(partner<0)assert.equal(team[slot].link,null);
     else{
       assert.equal(team[slot].link.with,partner);
       assert.equal(team[slot].link.name,G.links[hero].name);report.links++
     }
     const next=snapshot(state);assert(G.swap(next,slot));assert.equal(G.reserve(next),hero);queue.push(next)
   }
 }
 assert.equal(seen.size,24)
}
// Keyboard path for Tansy's review, confirmation, unequip and sale, plus the
// journal's read-only battle lock. No draw functions run during input.
{
 global.window={};global.TrailGrowth=G;global.BellPaint=()=>({});
 require('../combat/party.js');
 let writes=0;
 const p=makeParty(),page=window.PartyPage(null,null,()=>writes++);
 const press=(...codes)=>codes.forEach(k=>assert(page.key(k.length===1?'Key'+k:k,p)));
 page.open(false,'shop');press('E');assert(page.state().confirm);
 press('S','Tab','X');assert(!page.state().confirm);assert.equal(p.coins,65);
 press('Tab','E','E');assert.equal(writes,1);assert.deepEqual(p.weapon,[-1,0,-1,-1]);
 press('D','E','E');assert.equal(writes,1);
 press('Digit2','E','W','E','X');assert.equal(writes,2);assert.equal(page.state().mode,'shop');
 press('E','E');assert.equal(writes,3);assert.equal(p.coins,45);assert.equal(p.pack.length,0);
 page.open(false);press('Digit3','D','E');
 assert.deepEqual(p.lineup,[0,3,2]);assert.equal(writes,4);
 page.open(true);press('Digit3','E','Digit2','E','Digit1','E');
 assert.equal(writes,4);assert.deepEqual(p.lineup,[0,3,2]);reload(p)
}
// The optional chandlery advances 45 of the same 65 coins. Buying and
// equipping before Pip joins must survive both a reload and the crossing.
{
 const p=G.restore();
 const page=window.PartyPage(null,null,()=>{});
 const press=(...keys)=>keys.forEach(k=>assert(page.key(k.length===1?'Key'+k:k,p)));
 assert(G.openHarbor(p));assert.equal(p.coins,45);
 reject(p,()=>G.openHarbor(p));reject(p,()=>G.buy(p,0,2));reject(p,()=>G.buy(p,5,0));
 page.open(false,'harbor');press('Tab','Tab');assert.equal(page.state().hero,0);
 press('Tab','S','E','E');assert.equal(p.coins,5);assert.deepEqual(p.armor,[-1,0,-1]);
 press('Digit2','Digit1','D');assert.equal(page.state().mode,'gear');assert.equal(page.state().hero,0);
 press('S','E','S','E','X');assert.equal(page.state().mode,'harbor');
 assert.deepEqual(p.armor,[0,-1,-1]);reload(p);
 assert(G.joinPip(p));assert.equal(G.partySize(p),3);
 assert(G.train(p,2,1));assert(G.equip(p,1,0));assert(G.award(p,'coffin','eastWild0'));
 const next=reload(p);assert(G.beginChapter(next));assert.equal(next.coins,45);
 assert.deepEqual(next.skills,[0,0,2]);assert.deepEqual(next.gear,[-1,0,-1]);
 assert.deepEqual(next.armor,[0,-1,-1]);assert.equal(G.stats(next,0).hp,32);
 assert(G.recruit(next));assert(G.buy(next,0,3));reload(next);
 // The third row is a supply, independent of the currently selected hero.
 const q=G.restore();assert(G.openHarbor(q));
 page.open(false,'harbor');for(const k of ['KeyW','KeyE','KeyE'])assert(page.key(k,q));
 assert.equal(q.stock,1);assert.equal(q.coins,35);reload(q);
 assert(G.beginChapter(q));assert.equal(q.coins,55);assert.equal(G.bonuses(q)[0].stock,1);reload(q);
 const r=G.restore();assert(G.openHarbor(r));assert(G.beginChapter(r));
 assert.equal(r.coins,makeParty().coins);reject(r,()=>G.openHarbor(r));
 report.harbor=true
}
console.log(JSON.stringify(report,null,2))
