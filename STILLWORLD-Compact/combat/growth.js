// One shared journey level, separate gear and training for each traveler.
// Nothing here advances the ATB clock or reads a browser save.
(function(root){
'use strict';
// Preserve the original opening curve. A full journey can reach level 50.
// Each story step is a fixed XP award, never a multiplier on combat XP.
const thresholds=[0,30,84,145,215,310];
while(thresholds.length<50)thresholds.push(thresholds.at(-1)+100+5*(thresholds.length-6));
const trainingLevels=[1,4,9,15,22,30];
const chapterOf=p=>p.voyage||(p.chapter2?2:1);
const steps=[
  'joined','pool','joined','unlatched','weighed','rang','gears','delivered',
  'joined1','joined3','joined5','bess','press','atlas','bell','ready'
];
function points(p){
 return Math.max(p.earlyPoints||0,trainingLevels.filter(n=>level(p.xp)>=n).length)
}
const bosses=[['bridge','stoker','mine'],['warden'],['tidebell'],['chorus'],['winch'],['clerk'],['governor'],['postmaster'],
 ...['leviathan','briar','diver','conductor','bailiff','sentinel','archive'].map(id=>[id]),[]];
function nextPoint(p){return trainingLevels[points(p)]||null}
function summary(p,wins){
 const lv=level(p.xp),rest=thresholds[lv]-p.xp;
 const record=wins==null?'':wins+' '+(wins===1?'victory':'victories')+'   ·   ';
 return 'Level '+lv+'   ·   '+(rest>0?rest+' XP to next':'MAX')+'   ·   '+record+p.coins+' coins'
}
function study(p,step){
 const maxStep=chapterOf(p)*2;
 if(!Number.isInteger(step)||step<=p.steps||step>maxStep)return 0;
 const amount=thresholds[step]-thresholds[p.steps];
 p.steps=step;p.xp+=amount;return amount
}
// Called with the chapter's own journal, including on the first load of an
// older file. Reopening the end card or walking back outside gives no XP.
function progress(p,journal,finished=false){
 const n=chapterOf(p);
 const count=finished||journal?.completed?2:journal?.[steps[n-1]]?1:0;
 return study(p,(n-1)*2+count)
}
const discoveries={lostPost:15,pantry:15,cache:15,ticket:25,postbag:25,
 freight:25,pension:25,provisions:25,mailbag:25,
 find_red:15,find_cutting:15,find_lane:15,find_home:15,find_platform:15};
for(let n=9;n<=16;n++){
 discoveries['post'+n]=30;
 if(n<16)discoveries['cache'+n]=40
}
function discoveryXP(source){return Object.hasOwn(discoveries,source)?discoveries[source]:0}
function levelGains(lv){return {hp:4*(lv-1),power:Math.floor((lv-1)/2)}}
const items=[
 ['Mill pin','Attack +3','attack',{power:3}],
 ['Wool lining','Max HP +12','guard',{hp:12}],
 ['Blue ribbon','Time gauge fills 4% faster','map',{haste:4}],
 ['Veil silk','Guard gauge +15%','guard',{guard:15}],
 ['Shrine bell','Max HP +25','counter',{hp:25}],
 ['Prism lens','Attack +6','mark',{power:6}],
 ['Brass wheel','Time gauge fills 9% faster','redirect',{haste:9}],
 ['Copper clasp','Attack +5 and max HP +15','attack',{power:5,hp:15}],
 ['Glow amber','Attack +8 and gauge speed +5%','mark',{power:8,haste:5}],
 ['Wickstone','Max HP +36 and Guard gauge +12%','bell',{hp:36,guard:12}],
 ['Wing key','Gauge speed +10% and Attack +5','time',{haste:10,power:5}],
 ['Tide pearl','Max HP +30 and Attack +10','mark',{hp:30,power:10}],
 ['Tuning fork','Gauge speed +10% and Guard gauge +15%','bell',{haste:10,guard:15}],
 ['Choir pin','Attack +12 and gauge speed +8%','attack',{power:12,haste:8}],
 ['Net float','Max HP +32 and gauge speed +10%','time',{hp:32,haste:10}],
 ['Deep coral','Attack +16 and max HP +24','mark',{power:16,hp:24}],
 ['Watch chain','Attack +10 and Guard gauge +22%','guard',{power:10,guard:22}],
 ['Night seal','Attack +13 and gauge speed +12%','redirect',{power:13,haste:12}],
 ['Gate key','Max HP +46 and Guard gauge +20%','bell',{hp:46,guard:20}],
 ['Heart spring','Attack +16 and gauge speed +14%','time',{power:16,haste:14}],
 ['Wax seal','Max HP +40 and gauge speed +14%','redirect',{hp:40,haste:14}]
];
// XP, accessory, coins. Older checkpoints carry the same encounter receipts.
const loot={parasol:[30,3,20],coffin:[30,4,20],ray:[30,5,20],
 bridge:[60,6,40],mine:[55,7,60],grove:[60,8,40],warden:[65,9,60],
 latch:[40,10,35],tidebell:[75,11,75],echo:[55,12,45],chorus:[90,13,90],
 trawl:[60,14,55],winch:[95,15,95],watch:[65,16,65],clerk:[100,17,105],
 escort:[70,18,75],governor:[120,19,125],postmaster:[120,20,125]};
const grants={ferry:25,lostPost:45,pantry:35,cache:60,names:35,ticket:45,gauge:65,choir:80,postbag:50,
 freight:55,salvage:90,pension:65,register:100,provisions:70,regulator:120,mailbag:70,manifest:125,find_red:35,find_cutting:40,find_lane:45,find_home:50,find_platform:80};
const requires={ticket:3,gauge:3,choir:4,postbag:4,latch:3,tidebell:3,echo:4,chorus:4,
 freight:5,salvage:5,trawl:5,winch:5,pension:6,register:6,watch:6,clerk:6,
 provisions:7,regulator:7,escort:7,governor:7,mailbag:8,manifest:8,postmaster:8,find_red:8,find_cutting:8,find_lane:8,find_home:8,find_platform:8};
const guardians=['leviathan','briar','diver','conductor','bailiff','sentinel','archive'];
const heirlooms=[
 ['Mooring knot','Max HP +50 and Guard gauge +22%','guard',{hp:50,guard:22}],
 ['Crown seed','Attack +20 and max HP +24','mark',{power:20,hp:24}],
 ['Air stone','Gauge speed +18% and max HP +40','time',{haste:18,hp:40}],
 ['Brass ticket','Attack +18 and gauge speed +16%','time',{power:18,haste:16}],
 ['Scale weight','Max HP +75 and Attack +14','guard',{hp:75,power:14}],
 ['Master key','Attack +24 and Guard gauge +25%','bell',{power:24,guard:25}],
 ['Second hand','Gauge speed +20% and Attack +24','time',{power:24,haste:20}]
];
guardians.forEach((id,i)=>{
 const n=9+i;
 requires[id]=n;loot[id]=[125+5*i,items.length,130+i*10];items.push(heirlooms[i]);
 for(const [k,amount] of [['cache',85+5*i],['prep',45+i*5],['peace',130+i*10]]){
   requires[k+n]=n;grants[k+n]=amount
 }
});
for(let n=9;n<=16;n++){requires['post'+n]=n;grants['post'+n]=65}
const unlocked=(p,key)=>(p.voyage||0)>=(requires[key]||0);
// Append these after the original accessories. The item numbers of every
// older boss and the positions of equipped copies must survive a reload.
loot.stoker=[35,items.length,35];
items.push(['Emberglass','Attack +6 and Guard gauge +8%','guard',{power:6,guard:8}]);
function accessory(name,info,icon,stats){
 const item=items.length;
 items.push([name,info,icon,stats]);
 return {name,info,item}
}
const copperLoot={
 purse:{name:'35 coins',info:'35 coins',coins:35},
 badge:accessory('Pit badge','Max HP +18 and Guard gauge +8%','guard',{hp:18,guard:8}),
 spring:accessory('Winder spring','Attack +4 and gauge speed +6%','time',{power:4,haste:6})
};
function issueCopper(p,id,slot){
 const prize=copperLoot[id];
 if(prize.coins)p.coins+=prize.coins;
 else p.bag.splice(slot,0,prize.item);
 p.copper??={};
 p.copper[id]=slot;
 return prize
}
function takeCopper(p,id){
 if(p.chapter2||typeof id!=='string'||!Object.hasOwn(copperLoot,id)||Object.hasOwn(p.copper||{},id))return null;
 return issueCopper(p,id,copperLoot[id].coins?true:p.bag.length)
}
function restoreCopper(p,found){
 if(!found||typeof found!=='object'||Array.isArray(found))return;
 if(found.purse===true)issueCopper(p,'purse',true);
 // Reinsert the two chest drops between battle receipts before restoring
 // equipment. Only their positions are stored, never a price or an item ID.
 let previous=2;
 const drops=['badge','spring'].filter(id=>Number.isInteger(found[id]));
 for(const id of drops.sort((a,b)=>found[a]-found[b])){
   const slot=found[id];
   if(slot<=previous||slot>p.bag.length)continue;
   issueCopper(p,id,slot);
   previous=slot
 }
}
// Two chests and one optional patrol per dungeon. These are side routes.
// Even a full set of accessories keeps the same XP and training curve.
// Append new items after Copperworks so existing bag IDs remain stable.
const deepLoot={};
const patrolRules=()=>root.BellBattle?.rules||(typeof require==='function'&&require('./battle.js').BellBattle.rules);
function deepItem(name,icon,stats){
 const labels={power:'Attack',hp:'Max HP',haste:'Gauge speed',guard:'Guard gauge'};
 const info=Object.entries(stats).map(([key,n])=>labels[key]+' +'+n+(['guard','haste'].includes(key)?'%':'')).join(' and ');
 return accessory(name,info,icon,stats)
}
function dungeon(n,cache,drop){
 const kind='deep'+n,coins=25+5*Math.floor((n-2)/2),purse=15+5*Math.floor((n-2)/3);
 const prize=deepItem(...drop);
 const chests=[deepItem(...cache),{name:purse+' coins',info:purse+' coins',coins:purse}];
 deepLoot[n]={kind,coins,item:prize.item,name:prize.name,info:prize.info,chests,
   get enemies(){return patrolRules().rooms[kind]},
   get label(){const {foes}=patrolRules();return this.enemies.map(k=>foes[k].name).join(' & ')}
 };
 loot[kind]=[0,prize.item,coins]
}
// The cache and the patrol favor different roles at the same level.
dungeon(2, ['Reed whistle','time',{haste:6,hp:12}],        ['Moth brooch','attack',{power:6,guard:10}]);
dungeon(3, ['Lead line','guard',{hp:26,guard:10}],          ['Pilot’s eye','mark',{haste:8,power:7}]);
dungeon(4, ['Quiet key','bell',{guard:14,hp:25}],           ['Canto clasp','time',{haste:12,hp:18}]);
dungeon(5, ['Pearl thimble','mark',{power:10,haste:8}],     ['Salvage hook','guard',{hp:38,guard:13}]);
dungeon(6, ['Night pass','time',{haste:12,hp:25}],          ['Silver quill','attack',{power:14,guard:14}]);
dungeon(7, ['Brass tooth','attack',{power:15,hp:32}],       ['Escapement','time',{haste:13,guard:17}]);
dungeon(8, ['Route pin','guard',{hp:44,guard:17}],          ['Letter opener','attack',{power:14,haste:12}]);
dungeon(9, ['Sea knot','guard',{hp:49,haste:10}],           ['Foamglass','mark',{power:17,guard:18}]);
dungeon(10,['Acorn locket','bell',{hp:55,guard:18}],        ['Graft ring','time',{haste:15,power:15}]);
dungeon(11,['Diver’s bead','guard',{hp:57,power:13}],       ['Air valve','time',{haste:16,guard:17}]);
dungeon(12,['Punch card','mark',{power:19,guard:19}],       ['Cab lantern','time',{haste:16,hp:52}]);
dungeon(13,['Seal stone','guard',{hp:63,guard:21}],         ['Fine nib','attack',{power:20,haste:14}]);
dungeon(14,['Keyhole pin','guard',{hp:67,power:14}],    ['Twin wards','bell',{guard:23,haste:16}]);
dungeon(15,['Clock weight','guard',{hp:72,haste:15}],       ['Pendulum','attack',{power:22,guard:23}]);
// The three road families keep their chapter I IDs. Higher grades follow
// all old accessories so existing bag indices and trades stay valid.
const species=['parasol','coffin','ray'];
const fieldGear=[[3,4,5]];
for(const [i,grade] of 'II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI'.split(' ').entries()){
 const d=i+1;
 fieldGear.push([
   deepItem('Veil silk '+grade,'guard',{guard:15+Math.floor(d/2),haste:d}).item,
   deepItem('Shrine bell '+grade,'bell',{hp:25+3*d,guard:d}).item,
   deepItem('Prism lens '+grade,'mark',{power:6+d,haste:Math.ceil(d*2/3)}).item
 ])
}
// The numbered patrol slot determines the region even after leaving it.
// One bit per slot preserves chapter I gear from earlier game versions.
function patrolGear(p,id,slot,original,loading,bits){
 const index=slot.startsWith('groveWild')?Number(slot.slice(9)):
   slot.startsWith('voyageWild')?4+Number(slot.slice(10)):-1;
 if(index<0)return original;
 const bit=1<<index;
 if(loading&&(!Number.isSafeInteger(bits)||bits<0||bits>=2**30||!(bits&bit)))return original;
 p.fieldGear=(p.fieldGear||0)|bit;
 const chapter=index<4?2:3+Math.floor((index-4)/2);
 return fieldGear[chapter-1][species.indexOf(id)]
}
// Expected levels on the story route. A traveler can get ahead and
// keep that advantage. Extra fights taper off without blocking XP.
const par=[4,6,8,11,13,16,18,20,23,25,28,30,32,35,37,40];
const rates=n=>[8+2*n,5+n,2+Math.floor(n/2),1,0];
const wins=row=>row?row.counts.reduce((a,b)=>a+b,0):0;
function purse(n,count){
 const pay=3+Math.floor(n/2);
 return Math.min(3,count)*pay+Math.min(5,Math.max(0,count-3))*Math.ceil(pay/2)
}
function roam(p,kind){
 if(!species.includes(kind))return null;
 const chapter=chapterOf(p),lv=level(p.xp),target=par[chapter-1],ahead=lv-target;
 const count=wins(p.roam?.[chapter]);
 const band=lv===50?4:ahead>7?3:ahead>3?2:ahead>0?1:0;
 const fieldSize=chapter===1&&(p.harbor?!p.pipJoined:!p.steps)?2:active(p).length;
 return {roam:true,kind,slot:'roam-'+chapter+'-'+count+'-'+kind,chapter,fieldSize,level:lv,
   target,band,xp:rates(chapter)[band],coins:purse(chapter,count+1)-purse(chapter,count)}
}
// Record a count in each XP band and just one trophy per species per
// chapter. The drop position counts ordinary victories, excluding quest
// weapons and chests. Those are replayed separately in their original slots.
function ordinaryDrops(p){return Object.keys(p.clears).filter(k=>!k.startsWith('vow')).length}
function winRoam(p,id,slot){
 const q=roam(p,id);
 if(!q||q.slot!==slot)return null;
 const {chapter,xp,coins,band}=q,old=p.xp;
 const row=(p.roam??={})[chapter]??={counts:[0,0,0,0,0],drops:[]};
 row.counts[band]++;p.xp+=xp;p.coins+=coins;
 const lv=level(p.xp),type=species.indexOf(id);
 const receipt={xp,coins,old,total:p.xp,level:lv,up:lv>q.level,next:thresholds[lv]||0,base:thresholds[lv-1]};
 if(p.earlyPoints)receipt.earlyPoints=p.earlyPoints;
 if(!row.drops.some(d=>d[0]===type)){
   const grade=Math.min(chapter,1+Math.floor((q.level-1)*.4));
   const item=fieldGear[grade-1][type];
   row.drops.push([type,grade,ordinaryDrops(p)]);
   p.bag.push(item);receipt.item=item;receipt.name=items[item][0]
 }
 return receipt
}
function restoreRoam(p,saved){
 if(!saved||typeof saved!=='object'||Array.isArray(saved))return;
 const ordinary=ordinaryDrops(p);
 let prior=0,added=0,earned=0;
 for(let n=1;n<=chapterOf(p);n++){
   const row=saved[n];
   if(!row||!Array.isArray(row.counts)||row.counts.length!==5||
      !row.counts.every(k=>Number.isSafeInteger(k)&&k>=0)||!Array.isArray(row.drops))continue;
   const count=wins(row),pay=rates(n);
   const amount=row.counts.reduce((sum,k,i)=>sum+k*pay[i],0);
   if(!Number.isSafeInteger(count)||!count||earned+amount>thresholds.at(-1))continue;
   const drops=[];
   for(const drop of row.drops.slice(0,Math.min(count,3))){
     if(!Array.isArray(drop)||drop.length!==3||!drop.every(Number.isInteger))continue;
     const [type,grade,before]=drop;
     if(type<0||type>=species.length||grade<1||grade>n||before<prior||before>ordinary||
        drops.some(d=>d[0]===type))continue;
     p.bag.splice(3+before+added,0,fieldGear[grade-1][type]);
     added++;prior=before;drops.push(drop.slice())
   }
   (p.roam??={})[n]={counts:row.counts.slice(),drops};
   earned+=amount;p.xp+=amount;p.coins+=purse(n,count)
 }
}
function hasDeep(p,n,i){
 return Number.isInteger(n)&&(i===0||i===1)&&Object.hasOwn(p.deep?.[n]||{},i)
}
function issueDeep(p,n,i,slot){
 const prize=deepLoot[n].chests[i];
 if(i===0)p.bag.splice(slot,0,prize.item);
 else p.coins+=prize.coins;
 p.deep??={};p.deep[n]??={};p.deep[n][i]=slot;
 return prize
}
function takeDeep(p,n,i){
 if(n!==chapterOf(p)||!Object.hasOwn(deepLoot,n)||(i!==0&&i!==1)||hasDeep(p,n,i))return null;
 return issueDeep(p,n,i,i===0?p.bag.length:true)
}
function restoreDeep(p,found){
 if(!found||typeof found!=='object'||Array.isArray(found))return;
 // Each chest records the bag position of its accessory. Insert it among
 // the battle receipts before restoring equipment, even when the player
 // opened the shortcut and doubled back after defeating the guardian.
 let previous=Math.max(2,p.copper?.badge??2,p.copper?.spring??2);
 for(let n=2;n<=Math.min(chapterOf(p),15);n++){
   const row=found[n];
   if(!row||typeof row!=='object'||Array.isArray(row))continue;
   const slot=row[0];
   if(Number.isInteger(slot)&&slot>previous&&slot<=p.bag.length){
     issueDeep(p,n,0,slot);previous=slot
   }
   if(row[1]===true)issueDeep(p,n,1,true)
 }
}
// Wares have stable IDs. Weapons are fittings for each traveler's own weapon.
const wares=[
 {name:'Thorn grip',kind:'weapon',price:40,stats:{power:7},info:'Attack +7'},
 {name:'Swift braid',kind:'weapon',price:65,stats:{power:6,haste:8},info:'Attack +6 and gauge speed +8%'},
 {name:'Briar edge',kind:'weapon',price:90,stats:{power:14},info:'Attack +14'},
 {name:'Reed vest',kind:'armor',price:40,stats:{hp:24},info:'Max HP +24'},
 {name:'Bellweave',kind:'armor',price:65,stats:{hp:18,guard:12},info:'Max HP +18 and Guard gauge +12%'},
 {name:'Root mail',kind:'armor',price:90,stats:{hp:44},info:'Max HP +44'},
 {name:'Tonic flask',kind:'supply',price:10,info:'One extra tonic every battle.'},
 {name:'Ratchet',kind:'weapon',price:120,stats:{power:11,haste:10},info:'Attack +11 and gauge speed +10%'},
 {name:'Oilskin',kind:'armor',price:115,stats:{hp:36,guard:15},info:'Max HP +36 and Guard gauge +15%'},
 {name:'Songsteel',kind:'weapon',price:150,stats:{power:20},info:'Attack +20'},
 {name:'Choir coat',kind:'armor',price:145,stats:{hp:52,guard:9},info:'Max HP +52 and Guard gauge +9%'},
 {name:'Coral hook',kind:'weapon',price:175,stats:{power:16,haste:12},info:'Attack +16 and gauge speed +12%'},
 {name:'Pearl shell',kind:'armor',price:170,stats:{hp:48,guard:20},info:'Max HP +48 and Guard gauge +20%'},
 {name:'Quill blade',kind:'weapon',price:200,stats:{power:18,haste:14},info:'Attack +18 and gauge speed +14%'},
 {name:'Night mail',kind:'armor',price:195,stats:{hp:68,guard:10},info:'Max HP +68 and Guard gauge +10%'},
 {name:'Sun lance',kind:'weapon',price:225,stats:{power:28},info:'Attack +28'},
 {name:'Dawn plate',kind:'armor',price:220,stats:{hp:58,guard:24},info:'Max HP +58 and Guard gauge +24%'},
 {name:'Pilot’s knife',kind:'weapon',icon:'attack',price:245,stats:{power:21,haste:16},info:'Attack +21 and gauge speed +16%'},
 {name:'Deck coat',kind:'armor',icon:'salvage',price:240,stats:{hp:74,guard:16},info:'Max HP +74 and Guard gauge +16%'},
 {name:'Diving maul',kind:'weapon',icon:'build',price:280,stats:{power:36},info:'Attack +36'},
 {name:'Lock plate',kind:'armor',icon:'guard',price:270,stats:{hp:66,guard:32},info:'Max HP +66 and Guard gauge +32%'},
 {name:'Minute hand',kind:'weapon',icon:'time',price:325,stats:{power:25,haste:19},info:'Attack +25 and gauge speed +19%'},
 {name:'Tower mail',kind:'armor',icon:'counter',price:310,stats:{hp:92,guard:21},info:'Max HP +92 and Guard gauge +21%'}
];
// Quest prizes live in the same inventory as purchased fittings. The eight
// IDs follow the stable shop catalog. Only a matching boss win can issue one.
const heirloomStart=wares.length;
const weapons=[
 ['Millwright’s Fist',42,11,'counter'],
 ['True North',32,23,'mark'],
 ['Penny Black',30,25,'redirect'],
 ['Heartwood',36,17,'guard'],
 ['Twin Ratchet',41,12,'build'],
 ['Hushstring',31,24,'time'],
 ['Anchor Button',39,15,'salvage'],
 ['Freehand',38,16,'attack']
].map(([name,power,haste,icon],owner)=>({
 name,owner,kind:'weapon',icon,price:0,stats:{power,haste},info:'Attack +'+power+' and gauge speed +'+haste+'%'
}));
wares.push(...weapons);
function eligible(p,i){
 return Number.isInteger(i)&&i>=0&&i<8&&p.voyage>=9&&p.recovered?.length>=3&&p.recovered.includes(i)
}
function embark(p,i){
 if(!eligible(p,i)||p.trip||p.quests?.[i]?.step===3)return false;
 p.quests??={};
 p.quests[i]??={step:0};
 p.trip={i,home:p.lineup.slice()};
 p.lineup=[i,...p.lineup.filter(k=>k!==i)].slice(0,3);
 return true
}
function goBack(p){
 if(!p.trip)return false;
 const record=p.quests[p.trip.i];
 if(record.step===2)return false;
 p.lineup=p.trip.home;
 delete p.trip;
 return true
}
function giveWeapon(p,i){
 const id='vow'+i;
 if(!eligible(p,i)||p.clears[id])return false;
 p.clears[id]=id;
 p.trades.push(heirloomStart+i+1);
 p.pack.push(heirloomStart+i);
 return true
}
function winQuest(p,id){
 const i=Number(id.slice(3)),q=p.quests?.[i];
 if(!q||q.step!==1||p.trip?.i!==i||p.lineup[0]!==i||!giveWeapon(p,i))return null;
 q.step=2;
 p.weapon[i]=p.pack.length-1;
 const lv=level(p.xp);
 return {quest:true,name:weapons[i].name,ability:root.BellBattle?.rules.signatures?.[i]?.name,
   xp:0,coins:0,old:p.xp,total:p.xp,level:lv,up:false,next:thresholds[lv]||0,base:thresholds[lv-1]}
}
function restoreQuests(p,saved){
 if(!saved.quests||!p.voyage||p.voyage<9)return;
 for(let i=0;i<8;i++){
   const r=saved.quests[i];
   if(!r||!eligible(p,i)||!Number.isInteger(r.step)||r.step<0||r.step>3)continue;
   const won=!!p.clears['vow'+i];
   const q={step:won?Math.max(2,r.step):Math.min(1,r.step)};
   if(r.opened===true)q.opened=true;
   if(q.step>=2&&(r.reply===0||r.reply===1))q.reply=r.reply;
   if(q.step===3&&q.reply===undefined)q.reply=0;
   if(q.step<3&&r.map&&typeof r.map==='object'&&!Array.isArray(r.map)){
     q.map=JSON.parse(JSON.stringify(r.map))
   }
   p.quests??={};
   p.quests[i]=q
 }
 const t=saved.trip;
 if(t&&eligible(p,t.i)&&p.quests?.[t.i]?.step<3&&p.lineup[0]===t.i&&
    Array.isArray(t.home)&&t.home.length===3&&new Set(t.home).size===3&&t.home.every(i=>eligible(p,i))){
   p.trip={i:t.i,home:t.home.slice()}
 }
}
const harborStock=[0,3,6];
// Group the new fittings by kind. The flask is one step up from the top.
const catalogs={2:[0,1,2,3,4,5,6]};
for(let chapter=3;chapter<=7;chapter++){
 const goods=catalogs[chapter-1].slice();
 goods.splice(chapter,0,2*chapter+1);
 goods.splice(-1,0,2*chapter+2);
 catalogs[chapter]=goods
}
// Receipt IDs are permanent. Each new pair goes at the end of its own section.
for(let n=8;n<=16;n++){
 const goods=catalogs[n]=catalogs[n-1].slice(),weapon=({9:17,11:19,13:21})[n];
 if(weapon){
   goods.splice(goods.indexOf(3),0,weapon);
   goods.splice(-1,0,weapon+1)
 }
}
// Friends return in person. Stats and ownership survive the separation.
const returns={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
function recover(p,i){
 if(!returns[p.voyage]?.includes(i)||p.recovered.includes(i))return false;
 p.recovered.push(i);return true
}
function present(p){
 if(p.voyage>=9)return p.recovered.slice();
 if(p.voyage===8)return active(p);
 return Array.from({length:partySize(p)},(_,i)=>i)
}
function catalog(p){return p.chapter2?catalogs[p.voyage||2]:harborStock}
const links=[
 {name:'Northbound',with:1,bonus:32,detail:'Sable guides Venn’s fist. Attack +32.'},
 {name:'Star Mail',with:2,bonus:14,detail:'Pip delivers a star. Attack +14 and expose the foe for 2 hits.'},
 {name:'Round Trip',with:0,bonus:16,detail:'Venn volleys Pip’s letter. Attack +16 and heal each standing ally for 18 HP.'},
 {name:'Night Bloom',with:1,bonus:24,detail:'Sable guides Morrow. Attack +24 and ready a Split.'},
 {name:'Clock Post',with:2,bonus:18,detail:'Pip delivers a clockwork crab. Attack +18 and wind two shots.'},
 {name:'Duet',with:4,bonus:18,detail:'Orrik keeps time. Attack +18 and lower all enemy gauges by 45%.'},
 {name:'Flotsam',with:4,bonus:22,detail:'Orrik helps Noll rebuild. Attack +22 and heal each standing ally for 36 HP.'},
 {name:'Shadow Play',with:5,bonus:24,detail:'Vesper calls the echo. Attack +24 and copy the last enemy hit.'}
];
const paths=[
 [['Iron Fist','Counter and relay hits gain 12 damage.'],['Steady Feet','Gain 20 max HP.'],['Red Knuckle','Add 8 damage to every attack.']],
 [['Long View','Survey exposes a foe for 4 hits instead of 3.'],['Fine Point','Survey deals 15 more damage.'],['True North','Fill Sable’s time gauge 10% faster.']],
 [['Express Post','Redirect sends back 20 more damage when Pip acts alone.'],['Second Wind','Gain 18 max HP.'],['Tailwind','Fill Pip’s time gauge 10% faster.']],
 [['Bitter Cap','Split blocks one hit for an ally and returns 15 more damage.'],['Deep Roots','Gain 24 max HP.'],['Spore Wind','Fill Morrow’s time gauge 10% faster.']],
 [['Tight Spring','Each shot from the clockwork crab deals 12 more damage.'],['Hard Shell','Gain 26 max HP.'],['Iron Claw','Add 8 damage to every attack.']],
 [['Overtone','Attune deals 12 more damage to each foe.'],['Deep Breath','Gain 18 max HP.'],['Upbeat','Fill Vesper’s time gauge 10% faster.']],
 [['Spare Parts','Refit heals 16 more HP and deals 16 more damage.'],['Ballast','Gain 24 max HP.'],['Quick Sort','Fill Noll’s time gauge 10% faster.']],
 [['Second Voice','Mimic deals 15 more damage to each target.'],['Thick Lining','Gain 20 max HP.'],['Heavy Hand','Add 8 damage to every attack.']]
];
const trees=paths.map((path,i)=>[
 path[0],[links[i].name,links[i].detail+' Press 5 once per battle.'],
 path[1],['Head Start','Start your next gauge at 25% after a team attack.'],
 path[2],['Encore','Use '+links[i].name+' twice in one battle.']
]);
const has=(mask,j)=>!!(mask&(1<<j));
const spent=mask=>mask.toString(2).split('1').length-1;
function level(xp){return thresholds.filter(v=>v<=xp).length}
function partySize(p){return p.harbor&&!p.pipJoined?2:p.skills.length}
function member(p,i){return Number.isInteger(i)&&i>=0&&i<partySize(p)}
function supplyPack(p){
 Object.assign(p,{stock:0,trades:[],lineup:[0,1,2],pack:[],weapon:[-1,-1,-1],armor:[-1,-1,-1]})
}
// The same 65 coins fund either route. Nell advances part of the purse.
function openHarbor(p){
 if(p.harbor||p.chapter2)return false;
 supplyPack(p);
 p.harbor=true;p.pipJoined=false;p.coins+=45;return true
}
function joinPip(p){
 if(!p.harbor||p.pipJoined)return false;
 p.pipJoined=true;return true
}
function beginChapter(p){
 if(p.chapter2)return false;
 if(p.harbor)joinPip(p);else supplyPack(p);
 study(p,2);p.chapter2=true;p.grants={};p.coins+=p.harbor?20:65;
 return true
}
// A new chapter and its new traveler are separate events. The player can
// save between arrival and recruitment and keep the previous three fighters.
function beginVoyage(p,chapter){
 if(!p.chapter2||!Number.isInteger(chapter)||!catalogs[chapter]||(p.voyage||2)!==chapter-1||p.skills.length!==Math.min(trees.length,chapter+1))return false;
 study(p,2*(chapter-1));p.voyage=chapter;
 if(chapter===8)Object.assign(p,{reunited:false,pets:{},companion:null});
 else {
   if(chapter===9){
     p.reunited=true;p.recovered=[2,0];p.lineup=[0,1,2]
   }else if(chapter>9){
     for(const i of returns[chapter-1]||[])if(!p.recovered.includes(i))p.recovered.push(i)
   }
   if(chapter<16)p.coins+=90
 }
 return true
}
function join(p,i){
 if(!p.chapter2||i!==p.skills.length||i!==(p.voyage||2)+1||i>=trees.length)return false;
 p.skills.push(0);p.gear.push(-1);p.weapon.push(-1);p.armor.push(-1);
 return true
}
function recruit(p){return join(p,3)}
function grant(p,source,amount=grants[source]){
 // Only old receipts use the previous puzzle names. They may not be redeemed twice.
 if(p.grants&&typeof source==='string'&&/^(prep|peace)\d+$/.test(source)&&Object.hasOwn(p.grants,source.replace(/^(prep|peace)/,s=>s==='prep'?'peace':'prep')))return false;
 if(!p.chapter2||typeof source!=='string'||!Object.hasOwn(grants,source)||!unlocked(p,source)||grants[source]!==amount||Object.hasOwn(p.grants,source))return false;
 p.grants[source]=amount;p.coins+=amount;p.xp+=discoveryXP(source);return true
}
// Keep the original lineup and every absent traveler's equipment in the save.
function active(p){
 if(p.voyage===9&&p.recovered.length<3)return p.recovered.slice();
 if(p.voyage===8)return p.reunited?[2,0]:[2];
 return p.lineup?.slice()||[0,1,2]}
function reserves(p){
 if(p.voyage===8)return [];
 const order=active(p),bench=[];
 for(let i=partySize(p)-1;i>=0;i--)if(!order.includes(i)&&(!(p.voyage>=9)||p.recovered.includes(i)))bench.push(i);
 return bench
}
function reserve(p){return reserves(p)[0]??-1}
function swap(p,slot,i=reserve(p)){
 if(!Number.isInteger(slot)||slot<0||slot>2||!reserves(p).includes(i)||p.trip&&slot===0)return false;
 p.lineup[slot]=i;return true
}
// A lamp pays once, even when the player comes back in a different era.
// Rebuild earned coins before replaying purchases, just like chest receipts.
const townLamps={bay:1,works:1,wood:2,rill:3,abbey:4,sky:4,quay:5,city:6,lane:7,pilgrim:9};
function lightTown(p,id){
 if(!Object.hasOwn(townLamps,id)||townLamps[id]>chapterOf(p)||p.lamps?.[id])return false;
 (p.lamps??={})[id]=true;p.coins+=12;return true
}
const retrofits=[
 [9,500,'Field bunks','Party HP +30','hp',30],
 [11,800,'Flywheel','Party haste +8%','haste',8],
 [13,1150,'Arc forge','Party attack +10','power',10]
];
function install(p){
 const n=p.refits||0,r=retrofits[n];
 if(!r||chapterOf(p)<r[0]||p.coins<r[1])return false;
 p.coins-=r[1];p.refits=n+1;return true
}
function restore(saved){
 const p={xp:0,steps:0,bag:[0,1,2],gear:[-1,-1,-1],skills:[0,0,0],clears:{},coins:0};
 if(!saved)return p;
 if(saved.harbor===true){
   openHarbor(p);
   if(saved.pipJoined===true)joinPip(p)
 }
 if(saved.chapter2===true){
   beginChapter(p);
   const n=Array.isArray(saved.skills)?saved.skills.length:0;
   if(n>=4&&n<=trees.length)recruit(p);
   if(Number.isInteger(saved.voyage)&&catalogs[saved.voyage]&&n<=trees.length&&(n===Math.min(trees.length,saved.voyage+1)||n===saved.voyage+2)){
     for(let chapter=3;chapter<=saved.voyage;chapter++){
       if(!beginVoyage(p,chapter))break;
       if(n>p.skills.length)join(p,chapter+1)
     }
   }
   if(p.voyage>=8){
     p.reunited=p.voyage>8||saved.reunited===true;
     if(p.voyage>8&&Array.isArray(saved.recovered))for(const i of saved.recovered)recover(p,i);
     for(const id of Object.keys(tricks)){
       const pet=saved.pets?.[id];
       if(pet&&typeof pet==='object'&&!Array.isArray(pet)){
         p.pets[id]={games:Number.isInteger(pet.games)?Math.max(0,Math.min(99,pet.games)):0,found:pet.found===true,evolved:false};
         p.pets[id].evolved=pet.evolved===true&&petBonus(p,id).rank===3
       }
     }
     if(typeof saved.companion==='string'&&Object.hasOwn(p.pets,saved.companion))p.companion=saved.companion
   }
   const a=saved.lineup;
   if(Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(i=>member(p,i)&&(!(p.voyage>=9)||p.recovered.length<3||p.recovered.includes(i))))p.lineup=a.slice();
   for(const [source,amount] of Object.entries(saved.grants||{}))grant(p,source,amount)
 }
 // Recreate every copy from its source. Never trust a saved wallet or bag.
 study(p,saved.steps);
 let oldXP=0;
 for(const [slot,id] of Object.entries(saved.clears||{})){
   if(issueAward(p,id,slot,true,saved.fieldGear))oldXP+=loot[id][0]
 }
 restoreRoam(p,saved.roam);
 restoreCopper(p,saved.copper);
 restoreDeep(p,saved.deep);
 for(const id of Object.keys(townLamps))if(saved.lamps?.[id]===true)lightTown(p,id);
 // The former six-level tree granted a point every level. Preserve earned
 // training, including unspent points, without trusting the saved XP total.
 const previous=Math.min(6,level(oldXP));
 if(!Object.hasOwn(saved,'steps')&&previous>points(p))p.earlyPoints=previous;
 else if(Number.isInteger(saved.earlyPoints)&&saved.earlyPoints>1&&saved.earlyPoints<=previous)p.earlyPoints=saved.earlyPoints;
 if(p.pack){
   // Positive entries buy a catalog ID, negative entries sell an inventory
   // slot. Reconstruct in order before assigning any individual items.
   const trades=Array.isArray(saved.trades)?saved.trades:[];
   for(const t of trades){
     if(!Number.isSafeInteger(t))break;
     // Replay prizes at their original position, so a later sale still
     // addresses the correct slot even if a new quest was completed.
     if(t>heirloomStart){
       const i=t-heirloomStart-1,id='vow'+i;
       if(saved.clears?.[id]!==id||![2,3].includes(saved.quests?.[i]?.step)||!giveWeapon(p,i))break
     }else if(!(t>0?buy(p,t-1):sell(p,-t-1)))break
   }
 }
 restoreQuests(p,saved);
 if(Number.isInteger(saved.refits))for(let i=0;i<saved.refits;i++)if(!install(p))break;
 for(let i=0;i<p.skills.length;i++){
   for(const kind of p.pack?['gear','weapon','armor']:['gear']){
     const slot=saved[kind]?.[i];
     if(!p[kind].includes(slot))equip(p,i,slot,kind)
   }
   const m=saved.skills?.[i];
   if(Number.isInteger(m)&&m>=0&&m<64&&spent(m)<=points(p)&&((m>>2)&m)===(m>>2))p.skills[i]=m
 }
 return p
}
function award(p,id,slot=id){
 return typeof slot==='string'&&slot.startsWith('roam-')?winRoam(p,id,slot):issueAward(p,id,slot,false)
}
function issueAward(p,id,slot,loading,bits){
 if(typeof id==='string'&&id===slot&&/^vow[0-7]$/.test(id))return winQuest(p,id);
 if(typeof id!=='string'||!Object.hasOwn(loot,id)||!unlocked(p,id)||typeof slot!=='string'||Object.hasOwn(p.clears,slot))return null;
 if(id.startsWith('deep')){
   const n=Number(id.slice(4));
   if(loading?n>chapterOf(p):n!==chapterOf(p))return null
 }
 const road=/^(eastWild[0-2]|northWild[01]|copperWild[01])$/.test(slot)||p.chapter2&&/^groveWild[0-3]$/.test(slot)
   ||/^voyageWild(?:[0-9]|1[0-9]|2[0-5])$/.test(slot)&&Number(slot.slice(10))<2*(p.voyage-2);
 if(road?!['parasol','ray','coffin'].includes(id):slot!==id)return null;
 if(slot.startsWith('copperWild')&&id==='ray')return null;
 const [baseXP,baseItem,coins]=loot[id],old=p.xp;
 const item=road?patrolGear(p,id,slot,baseItem,loading,bits):baseItem;
 // Price a patrol by where it lives. On reload it may be fourteen chapters behind us.
 const xp=baseXP+(slot.startsWith('voyageWild')?5*(1+Math.floor(Number(slot.slice(10))/2)):0);
 p.xp+=xp;p.clears[slot]=id;p.bag.push(item);p.coins+=coins;
 const lv=level(p.xp);
 const receipt={xp,coins,old,total:p.xp,level:lv,up:lv>level(old),next:thresholds[lv]||0,base:thresholds[lv-1],item,name:items[item][0]};
 if(p.earlyPoints)receipt.earlyPoints=p.earlyPoints;
 return receipt
}
function train(p,i,j){
 if(!member(p,i)||!trees[i]?.[j]||!Number.isInteger(j))return false;
 const m=p.skills[i];
 if(has(m,j)?has(m,j+2):spent(m)>=points(p)||j>=2&&!has(m,j-2))return false;
 p.skills[i]^=1<<j;return true
}
function equip(p,i,slot,kind='gear'){
 if(!member(p,i)||!Number.isInteger(slot)||slot< -1)return false;
 if(kind==='gear'){
   if(slot>=p.bag.length)return false
 }else if(!p.pack||!['weapon','armor'].includes(kind)||slot!==-1&&wares[p.pack[slot]]?.kind!==kind)return false;
 const slots=p[kind],owner=slot<0?-1:slots.indexOf(slot);
 const bound=n=>kind==='weapon'?wares[p.pack[n]]?.owner:undefined;
 if(bound(slot)!==undefined&&bound(slot)!==i)return false;
 if(owner>=0&&owner!==i)slots[owner]=bound(slots[i])===undefined?slots[i]:-1;
 slots[i]=slot;return true
}
function canBuy(p,id,i){
 const a=wares[id];
 if(!p.pack||!Number.isInteger(id)||!catalog(p).includes(id)||!a||i!==undefined&&!member(p,i))return 'Unavailable.';
 if(a.kind==='supply'){
   if(p.stock>=3)return 'All three spare flasks are full.'
 }else{
   if(i!==undefined&&p.pack[p[a.kind][i]]===id)return 'Already equipped. Tab to change hero.';
   const limit=Math.min(trees.length,(p.voyage||2)+2);
   if(p.pack.filter(k=>k===id).length>=limit)return 'You already own '+limit+' copies.'
 }
 return p.coins<a.price?'Short by '+(a.price-p.coins)+' coins.':''
}
function buy(p,id,i){
 if(canBuy(p,id,i))return false;
 const a=wares[id];
 if(a.kind==='supply')p.stock++;
 else{
   p.pack.push(id);
   if(i!==undefined)equip(p,i,p.pack.length-1,a.kind)
 }
 p.coins-=a.price;p.trades.push(id+1);return true
}
function sell(p,slot){
 if(!p.pack||!Number.isInteger(slot)||slot<0||slot>=p.pack.length)return false;
 if(p.weapon.includes(slot)||p.armor.includes(slot)||wares[p.pack[slot]].owner!==undefined)return false;
 p.coins+=Math.floor(wares[p.pack[slot]].price/2);
 p.pack.splice(slot,1);
 for(const slots of [p.weapon,p.armor]){
   for(let j=0;j<slots.length;j++)if(slots[j]>slot)slots[j]--
 }
 p.trades.push(-slot-1);return true
}
function stats(p,i){
 const m=p.skills[i],core=has(m,0),mid=has(m,2),high=has(m,4);
 const partner=active(p).indexOf(links[i].with);
 const strong=i===0||i===4||i===7,bonus=levelGains(level(p.xp));
 const b={
   hero:i,stock:p.stock||0,hp:bonus.hp+(mid?[20,0,18,24,26,18,24,20][i]:0),
   power:bonus.power+(high&&strong?8:0),haste:high&&!strong?10:0,guard:0,
   counter:i===0&&core?12:0,survey:i===1&&mid?38:23,marks:i===1&&core?4:3,
   post:i===2&&core?20:0,split:i===3&&core?15:0,
   build:i===4&&core?12:0,tune:i===5&&core?12:0,
   salvage:i===6&&core?16:0,mimic:i===7&&core?15:0,
   link:has(m,1)&&partner>=0?{...links[i],with:partner,uses:has(m,5)?2:1,carry:has(m,3)?.25:0}:null
 };
 if(p.clears['vow'+i])b.signature=true;
 const add=kit=>{for(const key in kit)b[key]+=kit[key]};
 add(items[p.bag[p.gear[i]]]?.[3]);
 if(p.pack)for(const kind of ['weapon','armor'])add(wares[p.pack[p[kind][i]]]?.stats);
 return b
}
const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
function petBonus(p,id=p.companion){
 if(!(p.voyage>=8)||!Object.hasOwn(tricks,id)||!p.pets?.[id])return null;
 const {games,found,evolved}=p.pets[id];
 const rank=Math.min(3,1+games+Number(found)),advanced=!!evolved&&rank===3;
 return {id,name:id[0].toUpperCase()+id.slice(1),trick:tricks[id],rank,evolved:advanced,art:id+(advanced?'Evo':'')}
}
function evolve(p,id){
 const pet=petBonus(p,id);
 if(!pet||pet.rank!==3||pet.evolved)return false;
 p.pets[id].evolved=true;return true
}
function bonuses(p){
 const team=active(p).map(i=>stats(p,i));team.chapter=chapterOf(p);
 if(p.voyage>=8){team.fieldSize=team.length;team.pet=petBonus(p);team.pets=Object.keys(tricks).map(id=>petBonus(p,id)).filter(Boolean)}
 for(const r of retrofits.slice(0,p.refits||0))for(const member of team)member[r[4]]+=r[5];
 return team
}
root.TrailGrowth={retrofits,install,lightTown,deepLoot,takeDeep,hasDeep,copperLoot,takeCopper,weapons,eligible,embark,goBack,thresholds,bosses,trainingLevels,chapterOf,levelGains,progress,steps,summary,points,nextPoint,discoveryXP,items,trees,links,has,spent,level,restore,award,train,equip,bonuses,
 roam,openHarbor,joinPip,partySize,harborStock,catalog,beginChapter,recruit,beginVoyage,join,grant,petBonus,evolve,active,recover,present,reserves,reserve,swap,wares,canBuy,buy,sell,stats}
})(typeof window!=='undefined'?window:module.exports);
