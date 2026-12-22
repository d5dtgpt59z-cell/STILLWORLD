// node tests/progression.cjs
// Follow one save from the harbor through the last window. Only growth
// methods award XP. Chapter totals are independent snapshots of the curve.
'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {TrailGrowth:G}=require('../combat/growth.js');
const runtime={window:{}};
runInNewContext(readFileSync(require.resolve('../roaming.js'),'utf8'),runtime);
const roster=runtime.window.RoadRoster;
const seed=0x1cebe11;
const required=[['bridge','stoker','mine'],['warden'],['tidebell'],['chorus'],['winch'],['clerk'],
 ['governor'],['postmaster'],['leviathan'],['briar'],['diver'],['conductor'],['bailiff'],
 ['sentinel'],['archive'],[]];
const journals=['joined','pool','joined','unlatched','weighed','rang','gears','delivered',
 'joined1','joined3','joined5','bess','press','atlas','bell','ready'];
const lowXP=[234,430,700,1005,1335,1690,2085,2500,2940,3405,3895,4410,4950,5515,6105,6560];
const highXP=[444,865,1270,1735,2240,2785,3385,4020,4660,5335,6045,6790,7570,8385,9235,9720];
const lowLevel=[5,7,9,12,14,17,19,21,24,26,29,31,33,36,38,40];
const highLevel=[7,11,14,17,20,23,26,29,32,35,38,41,43,46,49,50];
const milestones=[1,4,9,15,22,30];
const storyCoins={2:['ferry','names'],3:['gauge'],4:['choir'],5:['salvage'],6:['register'],7:['regulator']};
const sideFights={2:'grove',3:'latch',4:'echo',5:'trawl',6:'watch',7:'escort'};
const sideFinds={2:['lostPost','pantry','cache'],3:['ticket'],4:['postbag'],5:['freight'],
 6:['pension'],7:['provisions'],8:['mailbag','find_red','find_cutting','find_lane','find_home','find_platform']};
const fixedPatrols=[['parasol','ray'],['parasol','ray'],['coffin','parasol'],['ray','coffin'],
 ['coffin','ray'],['parasol','coffin'],['ray','parasol'],['ray','coffin']];
const returnsToParty={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
const totals={reloaded:0,duplicates:0,choices:0};
const copy=p=>JSON.parse(JSON.stringify(p));
assert.deepEqual(G.bosses,required);
assert.deepEqual(G.steps,journals);
assert.deepEqual(G.trainingLevels,milestones);
assert.equal(G.thresholds.length,50);
assert.equal(G.thresholds.at(-1),9440);

function reload(p){
 const save=copy(p);
 const loaded=G.restore(save);
 assert.deepEqual(loaded,p);
 assert.deepEqual(G.bonuses(loaded),G.bonuses(p));
 assert.deepEqual(save,copy(p),'restore altered its input');
 totals.reloaded++;
 return loaded
}
function refused(p,fn){
 const before=copy(p);
 assert(!fn());
 assert.deepEqual(p,before,'a rejected transaction changed the journey');
 totals.duplicates++
}
function award(p,id,slot=id){
 const {xp,coins,bag}=p,n=bag.length;
 const receipt=G.award(p,id,slot);
 assert(receipt,slot);
 assert.equal(receipt.old,xp);assert.equal(receipt.total,p.xp);
 assert.equal(p.xp,xp+receipt.xp);assert.equal(p.coins,coins+receipt.coins);
 assert.equal(p.bag.length,n+1);assert.equal(p.bag[n],receipt.item);
 assert.equal(p.clears[slot],id);
 refused(p,()=>G.award(p,id,slot));
 return receipt
}
function grant(p,key,xp=0){
 const old=p.xp,coins=p.coins;
 assert(G.grant(p,key),key);
 assert.equal(p.xp-old,xp,key);assert.equal(G.discoveryXP(key),xp);
 assert.equal(p.coins-coins,p.grants[key]);
 refused(p,()=>G.grant(p,key))
}
function patrols(p,n,road){
 const patrol=(id,slot)=>{
   const receipt=award(p,id,slot);
   assert.equal(receipt.xp,30+5*Math.max(0,n-2));
   refused(p,()=>G.award(p,id==='ray'?'coffin':'ray',slot))
 };
 if(n===1){
   for(const q of roster(road,seed))patrol(q.kind,q.slot)
 }else if(n===2){
   const kinds=roster('east',seed).map(q=>q.kind);
   for(let i=0;i<4;i++)patrol(kinds[i%3],'groveWild'+i)
 }else if(n<16){
   const random=roster('east',(seed^(n*0x109ad))>>>0).map(q=>q.kind);
   for(let i=0;i<2;i++){
     const slot=(n-3)*2+i;
     patrol(fixedPatrols[n-8]?.[i]||random[slot%3],'voyageWild'+slot)
   }
 }
}
function train(p){
 const lv=G.level(p.xp),points=milestones.filter(n=>lv>=n).length;
 assert.equal(G.points(p),points);assert.equal(G.nextPoint(p),milestones[points]||null);
 assert.deepEqual(G.levelGains(lv),{hp:4*(lv-1),power:Math.floor((lv-1)/2)});
 for(const i of G.present(p)){
   for(let j=G.spent(p.skills[i]);j<points;j++){
     assert(G.train(p,i,j));totals.choices++
   }
   assert.equal(G.spent(p.skills[i]),points);
   if(points<6)refused(p,()=>G.train(p,i,points))
 }
}
function progress(p,journal,finished=false){
 const prior=p.xp,step=p.steps;
 const gained=G.progress(p,journal,finished);
 assert.equal(p.xp,prior+gained);
 assert.equal(p.steps,step+1);
 assert.equal(gained,G.thresholds[step+1]-G.thresholds[step]);
 refused(p,()=>G.progress(p,journal,finished))
}
function play(explore,deep=false){
 let p=G.restore();
 assert(G.openHarbor(p));assert(G.joinPip(p));
 const saves=[],rows=[];
 for(let n=1;n<=16;n++){
   if(n===2){assert(G.beginChapter(p));assert(G.recruit(p))}
   if(n>=3){
     assert(G.beginVoyage(p,n));
     if(n<7)assert(G.join(p,n+1));
     if(n===8){
       p.reunited=true;
       if(explore){p.pets.nib={games:2,found:true,evolved:false};p.companion='nib';assert(G.evolve(p,'nib'))}
     }
     for(const i of returnsToParty[n]||[])assert(G.recover(p,i))
   }
   assert.equal(G.chapterOf(p),n);
   assert.equal(p.steps,2*(n-1));
   const start=G.level(p.xp),journal={[journals[n-1]]:true};
   assert.equal(G.progress(p,{}),0);
   progress(p,journal);p=reload(p);
   if(n===2)for(const key of storyCoins[n])grant(p,key);
   if(explore){
     for(const key of sideFinds[n]||[])grant(p,key,n===2||key.startsWith('find_')?15:25);
     if(n>=9){
       grant(p,'post'+n,30);
       if(n<16)grant(p,'cache'+n,40)
     }
     patrols(p,n,'east');
     if(sideFights[n])award(p,sideFights[n]);
     if(deep&&G.deepLoot[n]){
       const xp=p.xp;
       assert(G.takeDeep(p,n,0));assert(G.takeDeep(p,n,1));
       assert.equal(award(p,'deep'+n).xp,0);
       assert.equal(p.xp,xp);
       p=reload(p)
     }
     // II–VII record preparation on the journal alone. Starting with
     // VIII, preparation also pays a distinct one-time purse.
     if(n>=2&&n<16){
       journal.prepared=true;
       refused(p,()=>G.progress(p,journal));
       if(n===8)grant(p,'manifest');
       if(n>8){
         grant(p,'prep'+n);assert.equal(p.grants['prep'+n],45+5*(n-9));
         refused(p,()=>G.grant(p,'peace'+n))
       }
     }
     if(n===2){
       assert(G.buy(p,0,0));assert(G.buy(p,3,1));assert(G.buy(p,6));
       assert(G.equip(p,2,p.bag.length-1))
     }
   }
   const pre=G.level(p.xp);
   for(const id of required[n-1]){
     award(p,id);
     if(explore&&id==='bridge'){
       patrols(p,n,'north');
       assert(G.takeCopper(p,'purse'));assert(G.takeCopper(p,'badge'));
       award(p,'parasol','copperWild0');assert(G.takeCopper(p,'spring'));
       award(p,'coffin','copperWild1')
     }
   }
   if(n>2)for(const key of storyCoins[n]||[])grant(p,key);
   progress(p,n===1?journal:{...journal,completed:true},n===1);
   train(p);p=reload(p);
   assert.equal(p.steps,n*2);
   refused(p,()=>G.progress(p,{completed:true}));
   refused(p,()=>G.progress(p,journal));
   for(const id of required[n-1])refused(p,()=>G.award(p,id));
   assert.equal(p.xp,(explore?highXP:lowXP)[n-1]);
   assert.equal(G.level(p.xp),(explore?highLevel:lowLevel)[n-1]);
   rows.push({chapter:n,start,pre,end:G.level(p.xp),xp:p.xp,points:G.points(p)});
   saves.push(copy(p))
 }
 assert.equal(Object.keys(p.clears).length,deep?74:explore?60:17);
 assert.equal(Object.keys(p.grants).length,explore?44:7);
 for(const [slot,id] of Object.entries(p.clears))refused(p,()=>G.award(p,id,slot));
 for(const key of Object.keys(p.grants))refused(p,()=>G.grant(p,key));
 refused(p,()=>G.award(p,'ray','voyageWild26'));
 assert.equal(G.summary(p).includes('MAX'),explore);
 assert(p.skills.every(mask=>mask===63));
 return {saves,rows}
}
const low=play(false),high=play(true,true),earlierHigh=play(true);
assert.deepEqual(earlierHigh.rows,high.rows);

// Compare the same shopping list at the last counter, before any rewards
// from XV. Keep earlier purchases and charge the actual catalog prices.
function outfit(run,count){
 const p=copy(run.saves[13]);
 assert(G.beginVoyage(p,15));
 const before=p.coins,xp=p.xp;
 for(let i=0;i<count;i++){
   for(const id of [21,22]){
     assert(G.buy(p,id,i));
     assert.equal(p.pack[p[G.wares[id].kind][i]],id);
     assert(!G.sell(p,p[G.wares[id].kind][i]));
     assert(!G.buy(p,id,i))
   }
 }
 assert.equal(before-p.coins,635*count);
 assert.equal(p.xp,xp);
 assert.deepEqual(G.restore(copy(p)),p);
 return {travelers:count,before,cost:before-p.coins,left:p.coins}
}
const shopping=[outfit(low,3),outfit(high,8)];
assert(shopping[0].before<shopping[1].cost);

// Re-create the earlier, fully explored journals before the dungeon opened.
// The equipment check uses the very same accessory as the full run.
function earlier(index){
 const old=copy(earlierHigh.saves[index]);
 for(const id of ['stoker','copperWild0','copperWild1'])delete old.clears[id];
 delete old.copper;
 const first=old.bag.indexOf(29);
 assert.equal(first,9);
 old.bag.splice(first,5);
 old.gear=old.gear.map(i=>i<first?i:i-5);
 old.coins-=110;old.xp-=95;
 assert.deepEqual(G.restore(old),old);
 return old
}
// A pre-milestone save lacks steps. Recover the story from the current
// journal exactly once and recover old training from verified wins alone.
const fresh=G.restore();
refused(fresh,()=>G.grant(fresh,'prep9'));
refused(fresh,()=>G.grant(fresh,'peace9'));
refused(fresh,()=>G.grant(fresh,'find_red'));
refused(fresh,()=>G.award(fresh,'archive'));
const fabricated=G.restore({...fresh,xp:999999,coins:999999,earlyPoints:6,steps:32,skills:[63,63,63]});
assert.deepEqual(fabricated,fresh);
for(const [index,previous] of [[0,5],[1,6]]){
 const old=earlier(index),expectedXP=old.xp;
 delete old.steps;
 old.xp=0;old.coins=0;
 old.skills[0]=(1<<previous)-1;
 old.skills[1]=0;
 const p=G.restore(old);
 assert.equal(p.earlyPoints,previous);assert.equal(G.points(p),previous);
 assert.equal(p.skills[0],old.skills[0]);assert.equal(p.skills[1],0);
 assert.equal(p.steps,2*index);
 const gain=G.progress(p,{completed:true});
 assert.equal(gain,G.thresholds[2*index+2]-G.thresholds[2*index]);
 assert.equal(p.xp,expectedXP);
 assert.equal(G.points(p),previous);
 for(let j=0;j<previous;j++)assert(G.train(p,1,j));
 assert.equal(p.skills[1],p.skills[0]);
 refused(p,()=>G.progress(p,{completed:true}));
 reload(reload(p))
}

// Earlier releases paid a single alternate receipt for a guardian. Keep
// that purse without issuing the corresponding preparation grant again.
for(let n=9;n<=15;n++){
 const old=earlier(n-1),boss=required[n-1][0];
 const priorXP=125+5*(n-9);
 const amount=130+10*(n-9),prep='prep'+n,prior='peace'+n;
 const expectedCoins=old.coins-old.grants[prep];
 delete old.steps;delete old.grants[prep];delete old.clears[boss];
 old.grants[prior]=amount;
 const p=G.restore(old);
 assert(!p.clears[boss]);assert.equal(p.coins,expectedCoins);
 assert.equal(p.grants[prior],amount);
 refused(p,()=>G.grant(p,prior));refused(p,()=>G.grant(p,prep));
 G.progress(p,{completed:true});
 assert.equal(p.xp,old.xp-priorXP);
 refused(p,()=>G.progress(p,{completed:true}));
 const duplicate=G.restore({...old,grants:{...old.grants,[prep]:45+5*(n-9)}});
 assert.equal(duplicate.coins,p.coins);
 assert.equal(duplicate.grants[prep],undefined);
 reload(p)
}
const rows=low.rows.map((r,i)=>({chapter:r.chapter,low:r,high:high.rows[i]}));
console.log(JSON.stringify({rows,totals,shopping},null,2));
