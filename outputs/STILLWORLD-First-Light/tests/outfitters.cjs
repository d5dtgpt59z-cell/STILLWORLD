'use strict';
// Run with node tests/outfitters.cjs. Test the real receipts, keyboard journal
// and checkpoint reader. There is no browser storage or injected inventory.
const assert=require('node:assert/strict');
const {TrailGrowth:G}=require('../combat/growth.js');
const report={purses:[],gear:[],rewards:[],denied:0,restores:0,swaps:0,changes:0};
const copy=p=>JSON.parse(JSON.stringify(p));
function restore(p){
  const q=G.restore(copy(p));
  assert.deepEqual(q,p);report.restores++;return q
}
function deny(p,f){
  const prior=copy(p);assert(!f());assert.deepEqual(prior,p);report.denied++
}
function start(chapter){
  const p=G.restore();
  assert(G.beginChapter(p));assert(G.recruit(p));
  for(let n=3;n<=chapter;n++){
    assert(G.beginVoyage(p,n));
    if(n<chapter)assert(G.join(p,n+1))
  }
  return p
}
const routes=[
  [5,335,[['freight',55],['salvage',90]],[['trawl',60,14,55],['winch',95,15,95]]],
  [6,425,[['pension',65],['register',100]],[['watch',65,16,65],['clerk',100,17,105]]],
  [7,515,[['provisions',70],['regulator',120]],[['escort',70,18,75],['governor',120,19,125]]]
];
let p=start(4);
assert(G.join(p,5));assert(G.buy(p,9,4));assert(G.swap(p,0,4));
assert(G.train(p,4,1));assert(G.equip(p,4,0));
for(const [n,purse,side,fights] of routes){
  const first=2*(n-3),weapon=n*2+1,armor=weapon+1;
  const shortcut=start(n);
  assert.equal(shortcut.coins,purse);
  assert.equal(shortcut.skills.length,n+1);
  assert.equal(shortcut.xp,G.thresholds[2*(n-1)]);
  report.purses.push(restore(shortcut).coins);
  for(const [grant] of side)deny(p,()=>G.grant(p,grant));
  for(const [id] of fights)deny(p,()=>G.award(p,id));
  deny(p,()=>G.award(p,'coffin','voyageWild'+first));
  for(const item of [weapon,armor])deny(p,()=>G.buy(p,item,4));
  deny(p,()=>G.beginVoyage(p,n+1));deny(p,()=>G.beginVoyage(p,String(n)));
  const before=p.coins;
  assert(G.beginVoyage(p,n));
  assert.equal(p.coins,before+90);
  deny(p,()=>G.beginVoyage(p,n));
  p=restore(p);
  if(n<7){
    deny(p,()=>G.beginVoyage(p,n+1));
    deny(p,()=>G.join(p,n+2));assert(G.join(p,n+1));
    assert(G.swap(p,1));assert.equal(p.lineup[1],n+1)
  }
  deny(p,()=>G.join(p,n+1));assert.equal(p.skills.length,Math.min(n+2,8));
  assert.equal(p.lineup[0],4);assert.equal(p.weapon[4],0);
  assert.equal(p.skills[4],2);assert.equal(p.gear[4],0);
  for(const [key,amount] of side){
    const balance=p.coins;
    deny(p,()=>G.grant(p,key,amount+1));
    assert(G.grant(p,key));assert.equal(p.coins,balance+amount);
    deny(p,()=>G.grant(p,key));p=restore(p)
  }
  for(const [id,xp,item,coins] of fights){
    const receipt=G.award(p,id);assert.deepEqual([receipt.xp,receipt.item,receipt.coins],[xp,item,coins]);
    report.rewards.push(receipt.name);
    assert(G.equip(p,p.lineup[1],p.bag.length-1));
    deny(p,()=>G.award(p,id));p=restore(p)
  }
  for(let i=first;i<first+2;i++){
    const slot='voyageWild'+i;
    deny(p,()=>G.award(p,'trawl',slot));
    assert(G.award(p,'ray',slot));
    deny(p,()=>G.award(p,'coffin',slot))
  }
  deny(p,()=>G.award(p,'ray','voyageWild'+(first+2)));
  const traveler=p.lineup[1],goods=G.catalog(p);
  assert.equal(goods[n],weapon);assert.equal(goods.at(-2),armor);assert.equal(goods.at(-1),6);
  const kit=G.stats(p,traveler),wallet=p.coins;
  assert(G.buy(p,weapon,traveler));assert(G.buy(p,armor,traveler));
  for(const id of [weapon,armor]){
    deny(p,()=>G.buy(p,id,traveler));
    deny(p,()=>G.sell(p,p.pack.indexOf(id)))
  }
  const equipped=G.stats(p,traveler);
  assert.equal(wallet-p.coins,G.wares[weapon].price+G.wares[armor].price);
  if(n<7){
    assert.equal(equipped.power-kit.power,G.wares[weapon].stats.power);
    assert.equal(equipped.hp-kit.hp,G.wares[armor].stats.hp)
  }
  report.gear.push([G.wares[weapon].name,G.wares[armor].name]);
  p=restore(p)
}
assert.equal(p.voyage,7);assert.equal(p.skills.length,8);
// Chapter Eight keeps all eight inventories while Pip travels alone.
deny(p,()=>G.beginVoyage(p,9));deny(p,()=>G.join(p,8));
const detached=copy(p);
assert(G.beginVoyage(detached,8));assert.deepEqual(G.active(restore(detached)),[2]);
deny(detached,()=>G.beginVoyage(detached,8));
for(const [id,partner,skill,boost,link] of [[6,4,'salvage',16,'Flotsam'],[7,5,'mimic',15,'Shadow Play']]){
  if(!p.lineup.includes(id))assert(G.swap(p,1,id));
  if(!p.lineup.includes(partner))assert(G.swap(p,0,partner));
  for(const j of [0,1,3,5])assert(G.train(p,id,j));
  const b=G.stats(restore(p),id);
  assert.equal(b[skill],boost);
  assert.equal(b.link.name,link);assert.equal(b.link.uses,2);assert.equal(b.link.carry,.25);
  assert.equal(p.lineup[b.link.with],partner);
  assert(G.swap(p,0));assert.equal(G.stats(p,id).link,null)
}
const forged=copy(p);
Object.assign(forged,{pack:[],xp:0,bag:[],stock:42,coins:99999});
forged.grants.unknown=999;forged.clears.voyageWild10='ray';
forged.trades.push(999);assert.deepEqual(G.restore(forged),p);
const lower=start(5);
const injected=copy(lower);
injected.trades.push(14);injected.grants.register=100;injected.clears.watch='watch';
injected.clears.voyageWild6='ray';assert.deepEqual(G.restore(injected),lower);

// Try every reserve at the keyboard. Changing the sorted order must leave
// the previous traveler selected so that a second confirmation undoes it.
global.window={};global.TrailGrowth=G;global.BellPaint=()=>({});
require('../combat/party.js');
const page=window.PartyPage(null,null,()=>report.changes++);
for(const [n] of routes){
  p=start(n);if(n<7)assert(G.join(p,n+1));
  const key=(...keys)=>keys.forEach(k=>assert(page.key(k.length===1?'Key'+k:k,p)));
  for(const [bench,hero] of G.reserves(p).entries())for(let slot=0;slot<3;slot++){
    page.open(false,'lineup');const before=copy(p);
    key(...Array(slot).fill('D'),...Array(bench).fill('S'),'E');
    assert.equal(p.lineup[slot],hero);key('E');
    assert.deepEqual(p,before);report.swaps++
  }
  page.open(false,'shop');
  const last=p.skills.length-1;
  key(...Array(last).fill('Tab'),...Array(n).fill('S'),'E');
  assert(page.state().confirm);key('X','E','E');assert.equal(p.weapon[last],0);
  const weapon=G.wares[p.pack[0]];
  assert.equal(p.coins,start(n).coins-weapon.price);p=restore(p);
  key('D','E');assert(!page.state().confirm);
  key('Digit2');assert.equal(page.state().hero,last);
  key('E','W','E','X','E','E');
  assert.equal(p.coins,start(n).coins-Math.ceil(weapon.price/2));
  assert.equal(p.weapon[last],-1);assert(!p.pack.length);
  key('A','W','W','E','E');assert.equal(p.armor[last],0);p=restore(p);
  const prior=copy(p);page.open(true,'lineup');
  key('W','D','E','Digit2','E','W','E','Digit1','D','E');
  assert.deepEqual(p,prior);
  // The two recruits are two places higher than their respective partners.
  if(n<7){
    page.open(false,'training');
    key('Digit3','E','D','S','S','E','Digit1','Tab','Tab','D','E');
    assert.deepEqual(p.lineup,[last,last-2,2]);assert.equal(p.skills[last],2);
    assert.equal(G.bonuses(restore(p))[0].link.name,n===5?'Flotsam':'Shadow Play')
  }
}
console.log(JSON.stringify(report,null,2))
