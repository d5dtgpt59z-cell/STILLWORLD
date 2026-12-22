// One shared journey level, separate gear and training for each traveler.
// Nothing here advances the ATB clock or reads a browser save.
(function(root){
'use strict';
const thresholds=[0,30,84,145,215,310];
const items=[
 ['Mill pin','Attack +3','attack',{power:3}],
 ['Wool lining','Max HP +12','guard',{hp:12}],
 ['Blue ribbon','Time gauge fills 4% faster','map',{haste:4}],
 ['Veil silk','Guard starts the next gauge at 51%','guard',{guard:15}],
 ['Shrine bell','Max HP +25','counter',{hp:25}],
 ['Prism lens','Attack +6','mark',{power:6}],
 ['Brass wheel','Time gauge fills 9% faster','redirect',{haste:9}],
 ['Copper clasp','Attack +5 and max HP +15','attack',{power:5,hp:15}],
 ['Glow amber','Attack +8 and gauge speed +5%','mark',{power:8,haste:5}],
 ['Wickstone','Max HP +36 and Guard gauge +12%','bell',{hp:36,guard:12}]
];
// XP, accessory, coins. Older checkpoints carry the same encounter receipts.
const loot={parasol:[30,3,20],coffin:[30,4,20],ray:[30,5,20],
 bridge:[60,6,40],mine:[55,7,60],grove:[60,8,40],warden:[65,9,60]};
const grants={ferry:25,lostPost:45,pantry:35,cache:60,names:35};
// Wares have stable IDs. Weapons are fittings for each traveler's own weapon.
const wares=[
 {name:'Thorn grip',kind:'weapon',price:40,stats:{power:7},info:'Attack +7'},
 {name:'Swift braid',kind:'weapon',price:65,stats:{power:6,haste:8},info:'Attack +6 and gauge speed +8%'},
 {name:'Briar edge',kind:'weapon',price:90,stats:{power:14},info:'Attack +14'},
 {name:'Reed vest',kind:'armor',price:40,stats:{hp:24},info:'Max HP +24'},
 {name:'Bellweave',kind:'armor',price:65,stats:{hp:18,guard:12},info:'Max HP +18 and Guard gauge +12%'},
 {name:'Root mail',kind:'armor',price:90,stats:{hp:44},info:'Max HP +44'},
 {name:'Tonic flask',kind:'supply',price:10,info:'One extra tonic every battle.'}
];
const links=[
 {name:'Northbound',with:1,bonus:32,detail:'Sable guides Venn’s fist. Attack +32.'},
 {name:'Star Mail',with:2,bonus:14,detail:'Pip delivers a star. Attack +14 and expose the foe for 2 hits.'},
 {name:'Round Trip',with:0,bonus:16,detail:'Venn volleys Pip’s letter. Attack +16 and heal each standing ally for 18 HP.'},
 {name:'Night Bloom',with:1,bonus:24,detail:'Sable guides Morrow. Attack +24 and ready a Split.'}
];
const paths=[
 [['Iron Fist','Counter and relay hits gain 12 damage.'],['Steady Feet','Gain 20 max HP.'],['Red Knuckle','Add 8 damage to every attack.']],
 [['Long View','Survey exposes a foe for 4 hits instead of 3.'],['Fine Point','Survey deals 15 more damage.'],['True North','Fill Sable’s time gauge 10% faster.']],
 [['Express Post','Redirect sends back 20 more damage when Pip acts alone.'],['Second Wind','Gain 18 max HP.'],['Tailwind','Fill Pip’s time gauge 10% faster.']],
 [['Bitter Cap','Split blocks one hit for an ally and returns 15 more damage.'],['Deep Roots','Gain 24 max HP.'],['Spore Wind','Fill Morrow’s time gauge 10% faster.']]
];
const trees=paths.map((path,i)=>[
 path[0],[links[i].name,links[i].detail+' Press 5 once per battle.'],
 path[1],['Head Start','Start your next gauge at 25% after a team attack.'],
 path[2],['Encore','Use '+links[i].name+' twice in one battle.']
]);
const has=(mask,j)=>!!(mask&(1<<j));
const spent=mask=>mask.toString(2).split('1').length-1;
function level(xp){return thresholds.filter(v=>v<=xp).length}
function member(p,i){return Number.isInteger(i)&&i>=0&&i<p.skills.length}
function beginChapter(p){
 if(p.chapter2)return false;
 Object.assign(p,{chapter2:true,coins:p.coins+65,stock:0,grants:{},trades:[],
   lineup:[0,1,2],pack:[],weapon:[-1,-1,-1],armor:[-1,-1,-1]});
 return true
}
function recruit(p){
 if(!p.chapter2||p.skills.length===4)return false;
 p.skills.push(0);p.gear.push(-1);p.weapon.push(-1);p.armor.push(-1);
 return true
}
function grant(p,source,amount=grants[source]){
 if(!p.chapter2||!Object.hasOwn(grants,source)||grants[source]!==amount||Object.hasOwn(p.grants,source))return false;
 p.grants[source]=amount;p.coins+=amount;return true
}
function active(p){return p.lineup?.slice()||[0,1,2]}
function reserve(p){return p.skills.findIndex((_,i)=>!active(p).includes(i))}
function swap(p,slot){
 const i=reserve(p);
 if(i<0||!Number.isInteger(slot)||slot<0||slot>2)return false;
 p.lineup[slot]=i;return true
}
function restore(saved){
 const p={xp:0,bag:[0,1,2],gear:[-1,-1,-1],skills:[0,0,0],clears:{},coins:0};
 if(!saved)return p;
 if(saved.chapter2===true){
   beginChapter(p);
   if(saved.skills?.length===4)recruit(p);
   const a=saved.lineup;
   if(Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(i=>member(p,i)))p.lineup=a.slice();
   for(const [source,amount] of Object.entries(saved.grants||{}))grant(p,source,amount)
 }
 // Recreate every copy from its source. Never trust a saved wallet or bag.
 for(const [slot,id] of Object.entries(saved.clears||{}))award(p,id,slot);
 if(p.chapter2){
   // Positive entries buy a catalog ID, negative entries sell an inventory
   // slot. Reconstruct in order before assigning any individual items.
   const trades=Array.isArray(saved.trades)?saved.trades:[];
   for(const t of trades){
     if(!Number.isSafeInteger(t)||!(t>0?buy(p,t-1):sell(p,-t-1)))break
   }
 }
 for(let i=0;i<p.skills.length;i++){
   for(const kind of p.chapter2?['gear','weapon','armor']:['gear']){
     const slot=saved[kind]?.[i];
     if(!p[kind].includes(slot))equip(p,i,slot,kind)
   }
   const m=saved.skills?.[i];
   if(Number.isInteger(m)&&m>=0&&m<64&&spent(m)<=level(p.xp)&&((m>>2)&m)===(m>>2))p.skills[i]=m
 }
 return p
}
function award(p,id,slot=id){
 if(typeof id!=='string'||!Object.hasOwn(loot,id)||typeof slot!=='string'||Object.hasOwn(p.clears,slot))return null;
 const road=/^(eastWild[0-2]|northWild[01])$/.test(slot)||p.chapter2&&/^groveWild[0-3]$/.test(slot);
 if(road?!['parasol','ray','coffin'].includes(id):slot!==id)return null;
 const [xp,item,coins]=loot[id],old=p.xp;
 p.xp+=xp;p.clears[slot]=id;p.bag.push(item);p.coins+=coins;
 const lv=level(p.xp);
 const receipt={xp,old,total:p.xp,level:lv,up:lv>level(old),next:thresholds[lv]||0,base:thresholds[lv-1],item,name:items[item][0]};
 if(p.chapter2)receipt.coins=coins;
 return receipt
}
function train(p,i,j){
 if(!member(p,i)||!trees[i]?.[j]||!Number.isInteger(j))return false;
 const m=p.skills[i];
 if(has(m,j)?has(m,j+2):spent(m)>=level(p.xp)||j>=2&&!has(m,j-2))return false;
 p.skills[i]^=1<<j;return true
}
function equip(p,i,slot,kind='gear'){
 if(!member(p,i)||!Number.isInteger(slot)||slot< -1)return false;
 if(kind==='gear'){
   if(slot>=p.bag.length)return false
 }else if(!p.chapter2||!['weapon','armor'].includes(kind)||slot!==-1&&wares[p.pack[slot]]?.kind!==kind)return false;
 const slots=p[kind],owner=slot<0?-1:slots.indexOf(slot);
 if(owner>=0)slots[owner]=slots[i];
 slots[i]=slot;return true
}
function canBuy(p,id,i){
 const a=wares[id];
 if(!p.chapter2||!Number.isInteger(id)||!a||i!==undefined&&!member(p,i))return 'Unavailable.';
 if(a.kind==='supply'){
   if(p.stock>=3)return 'All three spare flasks are full.'
 }else{
   if(i!==undefined&&p.pack[p[a.kind][i]]===id)return 'Already equipped. Tab to change hero.';
   if(p.pack.filter(k=>k===id).length>=4)return 'You already own four copies.'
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
 if(!p.chapter2||!Number.isInteger(slot)||slot<0||slot>=p.pack.length)return false;
 if(p.weapon.includes(slot)||p.armor.includes(slot))return false;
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
 const b={
   hero:i,stock:p.stock||0,hp:(level(p.xp)-1)*5+(mid?[20,0,18,24][i]:0),
   power:high&&i===0?8:0,haste:high&&i!==0?10:0,guard:0,
   counter:i===0&&core?12:0,survey:i===1&&mid?38:23,marks:i===1&&core?4:3,
   post:i===2&&core?20:0,split:i===3&&core?15:0,
   link:has(m,1)&&partner>=0?{...links[i],with:partner,uses:has(m,5)?2:1,carry:has(m,3)?.25:0}:null
 };
 const add=kit=>{for(const key in kit)b[key]+=kit[key]};
 add(items[p.bag[p.gear[i]]]?.[3]);
 if(p.chapter2)for(const kind of ['weapon','armor'])add(wares[p.pack[p[kind][i]]]?.stats);
 return b
}
function bonuses(p){return active(p).map(i=>stats(p,i))}
root.TrailGrowth={thresholds,items,trees,links,has,spent,level,restore,award,train,equip,bonuses,
 beginChapter,recruit,grant,active,reserve,swap,wares,canBuy,buy,sell,stats}
})(typeof window!=='undefined'?window:module.exports);
