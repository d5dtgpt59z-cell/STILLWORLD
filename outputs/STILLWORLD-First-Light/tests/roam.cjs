// node tests/roam.cjs [--json]
// Exercise the regular ATB clock and real chapter, reward and save operations.
'use strict';
const assert=require('node:assert/strict');
const {BellBattle:Battle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const types=['parasol','coffin','ray'];
const friends={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
const report={fights:[],reloads:0};
function reload(p){
 const copy=JSON.parse(JSON.stringify(p)),loaded=G.restore(copy);
 assert.deepEqual(loaded,p);
 assert.deepEqual(G.bonuses(loaded),G.bonuses(p));
 assert.deepEqual(copy,p);
 report.reloads++;
 return loaded
}
function arrive(p,n,early=false){
 if(n===1){
   assert(G.openHarbor(p));
   if(!early){assert(G.joinPip(p));G.progress(p,{joined:true})}
 }else if(n===2){
   assert(G.beginChapter(p));assert(G.recruit(p))
 }else{
   assert(G.beginVoyage(p,n));
   if(n<7)assert(G.join(p,n+1));
   if(n===8)p.reunited=!early;
   if(!early)for(const i of friends[n]||[])assert(G.recover(p,i))
 }
 assert.equal(G.chapterOf(p),n)
}
function team(chapter,early,profile){
 const p=G.restore();
 for(let n=1;n<=chapter;n++){
   arrive(p,n,early&&chapter===n);
   if(chapter===n)break;
   if(profile!=='shortcut')for(const boss of G.bosses[n-1])assert(G.award(p,boss));
   if(profile==='equipped'&&G.deepLoot[n]){
     G.takeDeep(p,n,0);assert(G.award(p,'deep'+n))
   }
 }
 if(profile==='equipped'){
   const lineup=G.active(p).slice(0,G.roam(p,'ray').fieldSize);
   const best=p.bag.map((id,i)=>({i,power:G.items[id][3].power||0})).sort((a,b)=>b.power-a.power);
   for(const [i,hero] of lineup.entries()){
     for(const j of [0,2,4,1,3,5].slice(0,G.points(p)))assert(G.train(p,hero,j));
     assert(G.equip(p,hero,best[i].i));
     for(const kind of ['weapon','armor']){
       const id=G.catalog(p).filter(k=>G.wares[k].kind===kind).at(-1);
       if(!G.canBuy(p,id,hero))assert(G.buy(p,id,hero))
     }
   }
 }
 return reload(p)
}
function fight(p,kind,mode,style,profile){
 const gear=G.bonuses(p),foe=G.roam(p,kind);
 gear.roam=foe;
 let turns=0,frames=0,wait=0,downs=0;
 const game=Battle(mode,(event,d)=>{
   if(event==='begin'&&d.actor===-1)turns++;
   if(event==='damage'&&d.target>=0&&d.down)downs++
 },kind,gear);
 const {s}=game;
 assert.equal(s.team.length,foe.fieldSize);
 const start=s.intent.damage;
 // Allow half a second to choose even in Active. No pets or healing.
 while(!s.result&&frames<30*90){
   if(!game.canAct())wait=0;
   else if(wait++>=15){
     const hero=s.team[s.actor],skill=game.list()[1];
     const defend=style==='skills'&&!skill.disabled&&s.boss.hp>hero.strength&&
       (hero.hero===1||hero.hero===2&&!s.intent.area||hero.hero===0&&s.intent.target===hero.i);
     assert(game.choose(defend?1:0,0));
     wait=0
   }
   frames++;game.tick(1/30)
 }
 const entry={chapter:foe.chapter,level:foe.level,heroes:s.team.map(h=>h.id).join('/'),kind,
   mode,profile,style,enemyHP:s.boss.max,firstHit:start,outcome:s.result,turns,downs,
   seconds:Math.round(frames/3)/10,commands:s.commands,
   health:Math.round(100*s.team.reduce((a,b)=>a+b.hp,0)/s.team.reduce((a,b)=>a+b.max,0)),
   xp:foe.xp,coins:foe.coins};
 report.fights.push(entry);
 assert.equal(s.result,'win',JSON.stringify(entry));
 assert(s.commands>0&&s.commands<=10&&entry.seconds<35,JSON.stringify(entry))
}
for(let n=1;n<=16;n++){
 for(const early of [1,8,9].includes(n)?[true,false]:[false]){
   for(const profile of ['shortcut','campaign','equipped']){
     const p=team(n,early,profile);
     for(const kind of types){
       const q=G.roam(p,kind);
       const expected=early?(n===8?1:2):n===8?2:3;
       assert.equal(q.fieldSize,expected);
       for(const mode of ['wait','active'])for(const style of ['attack','skills'])fight(p,kind,mode,style,profile);
       // Scripted groups, bosses, and plain road encounters retain their tuning.
       const basic=G.bonuses(p),old=Battle('wait',undefined,kind,basic).s;
       const road=(n-1)*[0,0,.4,1][basic.fieldSize||3],hp=Battle.rules.foes[kind].hp;
       assert.equal(old.boss.max,kind==='parasol'&&basic.fieldSize===1?hp/2:Math.round(hp*(1+.053*road)));
       const fixed=Battle('wait',undefined,'grove',basic).s.enemies;
       basic.roam=q;
       assert.deepEqual(Battle('wait',undefined,'grove',basic).s.enemies,fixed)
     }
   }
 }
}
function win(p,id){
 const before=structuredClone(p),foe=G.roam(p,id);
 assert.deepEqual(before,p);
 const result=G.award(p,id,foe.slot);
 assert(result&&result.xp===foe.xp&&result.coins===foe.coins);
 assert.equal(p.xp,before.xp+result.xp);
 assert.equal(p.coins,before.coins+result.coins);
 assert.equal(result.old,before.xp);assert.equal(result.total,p.xp);
 assert.deepEqual(before.clears,p.clears);
 assert(!G.award(p,id,foe.slot),'Repeated reward');
 assert.deepEqual(G.roam(reload(p),id),G.roam(p,id));
 return result
}
let p=G.restore();
assert.equal(G.roam(p,'keeper'),null);
assert.equal(G.award(p,'ray','roam-1-0-coffin'),null);
for(let n=1;n<=16;n++){
 arrive(p,n);
 const hero=G.active(p)[0];
 let reward=win(p,'parasol');
 assert(G.equip(p,hero,p.bag.length-1));p=reload(p);
 if(n===1){
   assert(G.takeCopper(p,'badge'));assert(G.award(p,'stoker'));
 }else if(G.deepLoot[n]){
   assert(G.takeDeep(p,n,0));assert(G.award(p,'deep'+n))
 }
 win(p,'coffin');
 if(n===1)assert(G.takeCopper(p,'spring'));
 if(n<16){
   const slot=n===1?'eastWild0':n===2?'groveWild0':'voyageWild'+(2*n-5);
   const item=G.award(p,'ray',slot).item;
   const stats=G.items[item][3];
   assert.equal(stats.power,5+n);
   assert(G.equip(p,hero,p.bag.length-1));
 }
 if(n===3){
   // Before regional grades the same save slots issued original accessories.
   const old=structuredClone(p);
   delete old.fieldGear;
   const legacy=G.restore(old);
   assert.equal(legacy.bag[legacy.gear[hero]],5);
   assert.equal(legacy.xp,p.xp);assert.equal(legacy.coins,p.coins);reload(legacy)
 }
 const prize=win(p,'ray');
 assert(G.items[prize.item][3].power<=5+n);
 assert(!win(p,'ray').name,'Duplicate accessory');
 for(const key of G.bosses[n-1])if(!p.clears[key])assert(G.award(p,key));
 p=reload(p)
}
report.saveBytes=JSON.stringify(p.roam).length;
assert(report.saveBytes<2048);
const forged=structuredClone(p);
forged.xp=0;forged.coins=0;forged.bag=[];
assert.deepEqual(G.restore(forged),p);
const loop=G.restore();
let prior=Infinity;
for(let i=0;i<10000;i++){
 const q=G.roam(loop,'ray'),result=G.award(loop,'ray',q.slot);
 assert(result.xp<=prior);prior=result.xp;
 if(q.level===50){assert.equal(result.xp,0);break}
 assert(result.xp>=1);
 if(i>=8)assert.equal(result.coins,0);
}
assert.equal(loop.xp,G.thresholds.at(-1));
assert.equal(loop.bag.length,4);
assert(JSON.stringify(loop.roam).length<128);
report.longRun=reload(loop).roam;
console.log(JSON.stringify(process.argv.includes('--json')?report:{...report,fights:report.fights.length},null,2));
