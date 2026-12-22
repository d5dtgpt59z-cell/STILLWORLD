// node tests/copper-growth.cjs [--json]
// Recreate the first chapter through public rewards, then cross into
// later journals using only JSON checkpoints and the regular shop.
'use strict';
const assert=require('node:assert/strict');
const {TrailGrowth:G}=require('../combat/growth.js');
const stats={orders:0,reloads:0,refusals:0,lateSaves:0};
const copy=p=>JSON.parse(JSON.stringify(p));
function reload(p){
 const save=copy(p),loaded=G.restore(save);
 assert.deepEqual(loaded,p);
 assert.deepEqual(save,p,'Restore changed the written save');
 assert.deepEqual(G.bonuses(loaded),G.bonuses(p));
 stats.reloads++;
 return loaded
}
function refused(p,fn){
 const before=copy(p);
 assert(!fn());assert.deepEqual(p,before);
 stats.refusals++
}
function* orders(todo){
 if(!todo.length){yield [];return}
 for(const next of todo)for(const rest of orders(todo.filter(t=>t!==next)))yield [next,...rest]
}
function enter(shop){
 const p=G.restore();
 if(shop){
   assert(G.openHarbor(p));assert(G.buy(p,0,0));
   assert(G.joinPip(p))
 }
 assert.equal(G.progress(p,{joined:true}),30);
 assert.equal(G.award(p,'bridge').item,6);
 assert.equal(G.level(p.xp),3);
 return p
}
const fights={stoker:['stoker',28,35,35],copperWild0:['parasol',3,30,20],copperWild1:['coffin',4,30,20]};
const chest={purse:'35 coins',badge:'Pit badge',spring:'Winder spring'};
const additions=[...Object.keys(fights),...Object.keys(chest)];
assert.deepEqual(G.bosses[0],['bridge','stoker','mine']);
assert.deepEqual(G.items.slice(27,31).map(item=>item[0]),['Second hand','Emberglass','Pit badge','Winder spring']);

// Slots are positions, not item types. Include a duplicate Veil silk, then
// equip a different traveler after each drop and reload in the middle.
for(const order of orders(additions)){
 let p=enter(stats.orders%2===1);
 assert(G.award(p,'parasol','northWild0'));
 assert(G.equip(p,2,p.bag.length-1));
 const initial=copy(p);
 let hero=0;
 for(const key of order){
   const {coins,xp,bag:{length:n}}=p;
   if(fights[key]){
     const [id,item,gain,pay]=fights[key];
     const receipt=G.award(p,id,key);
     assert.deepEqual(receipt,{xp:gain,coins:pay,old:xp,total:xp+gain,item,name:G.items[item][0],
       level:G.level(p.xp),up:G.level(p.xp)>G.level(xp),base:G.thresholds[G.level(p.xp)-1],next:G.thresholds[G.level(p.xp)]});
     assert.equal(p.xp,xp+gain);assert.equal(p.coins,coins+pay);assert.equal(p.bag[n],item);
     refused(p,()=>G.award(p,id,key))
   }else{
     const prize=G.takeCopper(p,key);
     assert.equal(prize.name,chest[key]);assert.deepEqual(prize,G.copperLoot[key]);
     assert.equal(p.xp,xp);
     if(key==='purse'){
       assert.equal(p.bag.length,n);assert.equal(p.coins,coins+35)
     }else{
       assert.equal(p.coins,coins);assert.equal(p.bag[n],prize.item);
       assert.equal(prize.info,G.items[prize.item][1])
     }
     refused(p,()=>G.takeCopper(p,key))
   }
   if(p.bag.length>n){
     assert.equal(p.bag.length,n+1);assert(G.equip(p,hero,n));hero=(hero+1)%3
   }
   p=reload(p)
 }
 assert.equal(p.coins-initial.coins,110);assert.equal(p.xp-initial.xp,95);
 assert.equal(p.bag.length-initial.bag.length,5);
 // Sorting the chest keys must not change either equipped copy.
 const reversed=Object.fromEntries(Object.entries(p.copper).reverse());
 assert.deepEqual(G.restore({...p,copper:reversed,xp:1,coins:0,bag:[]}),p);
 for(const key of Object.keys(chest))refused(p,()=>G.takeCopper(p,key));
 stats.orders++
}
assert.equal(stats.orders,720);

// Legacy entries at the Copper Lift remain playable without inserting any
// new wins or changing the accessory that was worn when the file was saved.
for(const shop of [false,true]){
 const p=enter(shop);
 assert(G.award(p,'mine'));assert(G.equip(p,2,4));
 reload(p);
 assert.equal(G.progress(p,{},true),54);
 assert.equal(p.xp,199);assert(!p.copper);assert(!p.clears.stoker);
 assert(G.beginChapter(p));assert(G.recruit(p));reload(p);
 assert.equal(p.bag[p.gear[2]],7);
 for(const id of Object.keys(chest))refused(p,()=>G.takeCopper(p,id))
}

// Do not confuse a chest, an arbitrary map slot or a repeated enemy with
// another recorded win. Damaged source fields do not create bag entries.
{
 const p=enter(false);
 for(const id of ['toString','__proto__','stoker',29,['purse'],null,{},'Purse'])refused(p,()=>G.takeCopper(p,id));
 for(const [id,slot] of [['ray','copperWild0'],['stoker','copperWild1'],['coffin','copperWild2'],
   ['parasol','copperWild00'],['stoker','purse'],['badge','badge']])refused(p,()=>G.award(p,id,slot));
 for(const copper of [[],true,0,'badge',{purse:35,badge:0,spring:99},{purse:'true',badge:'4',spring:3.5},
   {badge:[],spring:{},purse:{}},{wages:true,coins:1000}]){
   assert.deepEqual(G.restore({...p,copper}),p)
 }
 const first=copy(p);
 assert(G.takeCopper(first,'badge'));
 assert.deepEqual(G.restore({...p,copper:{badge:4,spring:4}}),first)
}

// Exercise all three accessories through the party stats. Sell ordinary
// gear and buy a tonic with the larger purse, then check the replay after
// every separation, reunion and quest weapon.
for(const shop of [false,true]){
 let p=enter(shop);
 const prev=G.bonuses(p);
 assert(G.takeCopper(p,'purse'));
 assert(G.takeCopper(p,'spring'));assert(G.equip(p,2,4));
 assert(G.award(p,'stoker'));assert(G.equip(p,0,5));
 assert(G.takeCopper(p,'badge'));assert(G.equip(p,1,6));
 const b=G.bonuses(p);
 assert.equal(b[0].power-prev[0].power,6);assert.equal(b[0].guard-prev[0].guard,8);
 assert.equal(b[1].hp-prev[1].hp,18);assert.equal(b[1].guard-prev[1].guard,8);
 assert.equal(b[2].power-prev[2].power,4);assert.equal(b[2].haste-prev[2].haste,6);
 assert(G.award(p,'mine'));G.progress(p,{},true);
 assert.equal(p.xp,234);assert.equal(G.level(p.xp),5);
 assert(G.beginChapter(p));assert(G.recruit(p));
 if(shop){assert(G.equip(p,0,-1,'weapon'));assert(G.sell(p,0))}
 assert(G.buy(p,6));assert(G.buy(p,2,0));assert(G.buy(p,5,2));
 p=reload(p);
 for(let n=3;n<=16;n++){
   assert(G.beginVoyage(p,n));
   if(n<=6)assert(G.join(p,n+1));
   if(n===8)p.reunited=true;
   for(const i of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]})[n]||[]){
     assert(G.recover(p,i));
     assert(G.embark(p,i));p.quests[i].step=1;
     assert(G.award(p,'vow'+i));p.quests[i].step=3;p.quests[i].reply=i%2;
     assert(G.goBack(p))
   }
   p=reload(p);
   assert.deepEqual(p.gear.slice(0,3).map(i=>p.bag[i]),[28,29,30]);
   stats.lateSaves++
 }
}
stats.passed=true;
console.log(JSON.stringify(stats,null,2));
