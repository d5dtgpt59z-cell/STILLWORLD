'use strict';
// Check formation changes through the completed eight-person crew.
// Uses no browser, save editor or assets. Run with node tests/reserves.cjs.
const assert=require('node:assert/strict');
const {TrailGrowth:G}=require('../combat/growth.js');
const {BellBattle:Battle}=require('../combat/battle.js');
const report={reloads:0,refused:0,lineups:{},swaps:0,links:0,journalWrites:0};
function reload(p){
  const q=G.restore(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(q,p);report.reloads++;return q
}
function reject(p,operation){
  const before=structuredClone(p);
  assert(!operation());assert.deepEqual(p,before);report.refused++
}
function crossing(){
  const p=G.restore();
  assert(G.beginChapter(p));assert(G.recruit(p));return p
}
function crew(size){
  const p=crossing();
  for(let i=4;i<size;i++){
    assert(G.beginVoyage(p,i-1));assert(G.join(p,i))
  }
  return p
}

// Checkpoint before and after each recruitment, carrying a Chapter Two
// purchase through both transfers. Advance funds pay once on each route.
{
  let p=G.restore();
  reject(p,()=>G.beginVoyage(p,3));
  assert(G.openHarbor(p));assert(G.buy(p,3,1));assert(G.beginChapter(p));
  reject(p,()=>G.beginVoyage(p,3));assert(G.recruit(p));assert(G.swap(p,0));
  reject(p,()=>G.beginVoyage(p,4));reject(p,()=>G.grant(p,'ticket'));
  reject(p,()=>G.buy(p,7));reject(p,()=>G.join(p,4));
  reject(p,()=>G.award(p,'latch'));reject(p,()=>G.award(p,'ray','voyageWild0'));
  p=reload(p);
  assert(G.beginVoyage(p,3));assert.equal(p.coins,115);
  reject(p,()=>G.beginVoyage(p,4));reject(p,()=>G.beginVoyage(p,3));
  reject(p,()=>G.join(p,5));reject(p,()=>G.buy(p,9));
  reject(p,()=>G.grant(p,'postbag'));reject(p,()=>G.grant(p,'choir'));
  reject(p,()=>G.award(p,'echo'));reject(p,()=>G.award(p,'coffin','voyageWild2'));
  p=reload(p);assert(G.join(p,4));reject(p,()=>G.recruit(p));
  assert.deepEqual(G.reserves(p),[4,0]);assert(G.swap(p,1));
  assert.equal(G.stats(p,1).hp,40);
  const grant=(id,n)=>{
    const old=p.coins;
    reject(p,()=>G.grant(p,id,n+1));
    assert(G.grant(p,id));assert.equal(p.coins,old+n);
    reject(p,()=>G.grant(p,id));p=reload(p)
  };
  const award=(id,slot,index,coins)=>{
    const old=p.coins,receipt=G.award(p,id,slot);
    assert.equal(receipt.item,index);assert.equal(receipt.coins,coins);
    assert.equal(p.coins,old+coins);
    reject(p,()=>G.award(p,id,slot));p=reload(p)
  };
  grant('ticket',45);grant('gauge',65);
  award('latch','latch',10,35);award('tidebell','tidebell',11,75);
  award('ray','voyageWild0',64,20);award('coffin','voyageWild1',63,20);
  assert(G.buy(p,7,4));assert(G.buy(p,8,2));assert(G.buy(p,6));
  assert.equal(G.stats(p,4).power,14);assert.equal(G.stats(p,4).haste,10);
  assert.equal(G.stats(p,2).guard,15);
  p=reload(p);const wallet=p.coins;
  assert(G.beginVoyage(p,4));assert.equal(p.coins,wallet+90);
  reject(p,()=>G.beginVoyage(p,4));reject(p,()=>G.beginVoyage(p,3));
  reject(p,()=>G.join(p,4));p=reload(p);assert(G.join(p,5));
  reject(p,()=>G.join(p,5));reject(p,()=>G.join(p,6));
  grant('choir',80);grant('postbag',50);
  reject(p,()=>G.award(p,'latch','voyageWild3'));
  reject(p,()=>G.award(p,'coffin','voyageWild4'));
  award('echo','echo',12,45);award('chorus','chorus',13,90);
  award('parasol','voyageWild2',65,20);award('coffin','voyageWild3',66,20);
  assert(G.buy(p,9,5));assert(G.buy(p,10,5));
  assert.equal(G.stats(p,5).power,25);assert.equal(G.stats(p,5).guard,9);
  assert(G.equip(p,4,p.bag.indexOf(11)));assert(G.equip(p,5,p.bag.indexOf(13)));
  // A returning player who learned all six nodes under the old cap keeps them.
  const old=structuredClone(p);delete old.steps;
  old.skills[4]=old.skills[5]=63;p=G.restore(old);
  assert.equal(G.points(p),6);
  const a=G.stats(p,4),b=G.stats(p,5);
  assert.deepEqual([a.build,a.tune,a.power,a.hp,a.haste],[12,0,34,96,10]);
  assert.deepEqual([b.build,b.tune,b.power,b.hp,b.haste],[0,12,37,110,18]);
  assert(G.swap(p,0,5));assert.deepEqual(G.active(p),[5,4,2]);
  const g=Battle('wait',undefined,'chorus',G.bonuses(reload(p)));
  assert.equal(g.s.tonics,5);
  assert.equal(g.s.tonePower,42);assert.equal(g.s.boltPower,54);
  assert.equal(g.s.team[0].link.name,'Duet');
  assert.equal(g.s.team[1].link.name,'Clock Post');
  assert.equal(g.s.team[1].link.uses,2);assert.equal(g.s.team[1].link.carry,.25);
  const forged=structuredClone(p);
  Object.assign(forged,{coins:99999,stock:200,xp:0,pack:[],bag:[]});
  forged.clears.voyageWild4='coffin';forged.trades.push(999);
  assert.deepEqual(G.restore(forged),p);
  forged.lineup=[5,5,7];assert.deepEqual(G.restore(forged).lineup,[0,1,2]);
  const prior=crossing();
  Object.assign(prior,{grants:{ticket:45},clears:{latch:'latch'},trades:[8]});
  assert.deepEqual(G.restore(prior),crossing());
  assert.deepEqual(G.restore({...prior,voyage:4}),crossing())
}
// Find every distinct trio, then test every possible trade from that trio.
for(const n of [5,6,7,8]){
  const p=crew(n);
  for(let i=0;i<n;i++)assert(G.train(p,i,1));
  const queue=[p],seen=new Set([p.lineup.join()]);
  for(const state of queue){
    const lineup=G.active(state),waiting=G.reserves(state);
    assert.equal(waiting.length,n-3);
    assert.equal(new Set([...lineup,...waiting]).size,n);
    const b=G.bonuses(state);
    for(const [slot,i] of lineup.entries()){
      assert.equal(b[slot].hero,i);
      const partner=lineup.indexOf(G.links[i].with);
      if(partner<0)assert.equal(b[slot].link,null);
      else{assert.equal(b[slot].link.with,partner);report.links++}
      reject(state,()=>G.swap(state,slot,i));
      for(const incoming of waiting){
        const next=structuredClone(state);
        assert(G.swap(next,slot,incoming));assert.equal(next.lineup[slot],incoming);
        const copy=reload(next);
        assert(G.swap(copy,slot,i));assert.deepEqual(copy,state);report.swaps++;
        const key=next.lineup.join();
        if(!seen.has(key)){queue.push(next);seen.add(key)}
      }
    }
  }
  assert.equal(seen.size,n*(n-1)*(n-2));report.lineups[n]=seen.size
}
// Key-only paths. A second E must undo the swap even if the new reserve
// would sort into a different row. Equipped gear cannot be sold.
{
  global.window={};global.TrailGrowth=G;global.BellPaint=()=>({});
  require('../combat/party.js');
  const page=window.PartyPage(null,null,()=>report.journalWrites++);
  const p=crew(6);
  const keys=(...keys)=>keys.forEach(k=>assert(page.key(k.length===1?'Key'+k:k,p)));
  page.open(false,'lineup');
  keys('E');assert.deepEqual(p.lineup,[5,1,2]);assert.equal(page.state().bench,2);
  keys('E');assert.deepEqual(p.lineup,[0,1,2]);
  keys('S','D','E');assert.deepEqual(p.lineup,[0,4,2]);
  keys('Tab','A','E');assert.deepEqual(p.lineup,[5,4,2]);
  page.open(false,'shop');
  keys('Tab','Tab','Tab','Tab','Tab','W','W','E');
  assert(page.state().confirm);assert.equal(p.coins,245);
  keys('X','E','E');assert.equal(p.coins,100);assert.deepEqual(p.pack,[10]);
  keys('D','E','E');assert.equal(p.coins,100);
  keys('Digit2','E','W','E','X','E','E');assert.equal(p.coins,172);assert.deepEqual(p.pack,[]);
  keys('A','S','S','S','S','E','E');assert.equal(p.coins,22);
  assert.equal(G.stats(p,5).power,23);
  const before=reload(p);
  page.open(true,'lineup');keys('S','D','E','Digit1','E','Digit2','E','Digit3','E');
  assert.deepEqual(p,before);
  page.open(false,'lineup');keys('S','E');assert.equal(G.stats(p,5).power,23);
  assert(G.reserves(p).includes(5));reload(p)
}
console.log(JSON.stringify(report,null,2));
