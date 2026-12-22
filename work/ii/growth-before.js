// One shared journey level, separate gear and training for each traveler.
// Nothing here advances the ATB clock or reads a browser save.
(function(root){
'use strict';
const thresholds=[0,30,84,145,215];
const items=[
 ['Mill pin','Attack +3','attack',{power:3}],
 ['Wool lining','Max HP +12','guard',{hp:12}],
 ['Blue ribbon','Time gauge fills 4% faster','map',{haste:4}],
 ['Veil silk','Guard starts the next gauge at 51%','guard',{guard:15}],
 ['Shrine bell','Max HP +25','counter',{hp:25}],
 ['Prism lens','Attack +6','mark',{power:6}],
 ['Brass wheel','Time gauge fills 9% faster','redirect',{haste:9}],
 ['Copper clasp','Attack +5 and max HP +15','attack',{power:5,hp:15}]
];
const loot={parasol:[30,3],coffin:[30,4],ray:[30,5],bridge:[60,6],mine:[55,7]};
const links=[
 {name:'Northbound',with:1,bonus:32,detail:'Sable guides Venn’s fist. Attack +32.'},
 {name:'Star Mail',with:2,bonus:14,detail:'Pip delivers a star. Attack +14 and expose the foe for 2 hits.'},
 {name:'Round Trip',with:0,bonus:16,detail:'Venn volleys Pip’s letter. Attack +16 and heal each standing ally for 18 HP.'}
];
const paths=[
 [['Iron Fist','Counter and relay hits gain 12 damage.'],['Steady Feet','Gain 20 max HP.'],['Red Knuckle','Add 8 damage to every attack.']],
 [['Long View','Survey exposes a foe for 4 hits instead of 3.'],['Fine Point','Survey deals 15 more damage.'],['True North','Fill Sable’s time gauge 10% faster.']],
 [['Express Post','Redirect sends back 20 more damage when Pip acts alone.'],['Second Wind','Gain 18 max HP.'],['Tailwind','Fill Pip’s time gauge 10% faster.']]
];
const trees=paths.map((path,i)=>[
 path[0],[links[i].name,links[i].detail+' Press 5 once per battle.'],
 path[1],['Head Start','Start your next gauge at 25% after a team attack.'],
 path[2],['Encore','Use '+links[i].name+' twice in one battle.']
]);
const has=(mask,j)=>!!(mask&(1<<j));
const spent=mask=>mask.toString(2).split('1').length-1;
function level(xp){return thresholds.filter(v=>v<=xp).length}
function restore(saved){
 const p={xp:0,bag:[0,1,2],gear:[-1,-1,-1],skills:[0,0,0],clears:{}};
 if(!saved)return p;
 // Replay receipts so a malformed or older checkpoint cannot manufacture items.
 for(const [slot,id] of Object.entries(saved.clears||{})){
   const road=/^(eastWild[0-2]|northWild[01])$/.test(slot);
   if(Object.hasOwn(loot,id)&&(road?['parasol','ray','coffin'].includes(id):slot===id))award(p,id,slot)
 }
 for(let i=0;i<3;i++){
   const g=saved.gear?.[i],m=saved.skills?.[i];
   if(Number.isInteger(g)&&g>=0&&g<p.bag.length&&!p.gear.includes(g))p.gear[i]=g;
   if(Number.isInteger(m)&&m>=0&&m<64&&spent(m)<=level(p.xp)&&((m>>2)&m)===(m>>2))p.skills[i]=m
 }
 return p
}
function award(p,id,slot=id){
 if(!Object.hasOwn(loot,id)||Object.hasOwn(p.clears,slot))return null;
 const [xp,item]=loot[id],old=p.xp;
 p.xp+=xp;p.clears[slot]=id;p.bag.push(item);
 const lv=level(p.xp);
 return {xp,old,total:p.xp,level:lv,up:lv>level(old),next:thresholds[lv]||0,base:thresholds[lv-1],item,name:items[item][0]}
}
function train(p,i,j){
 if(!trees[i]?.[j]||!Number.isInteger(j))return false;
 const m=p.skills[i];
 if(has(m,j)?has(m,j+2):spent(m)>=level(p.xp)||j>=2&&!has(m,j-2))return false;
 p.skills[i]^=1<<j;return true
}
function equip(p,i,slot){
 if(!trees[i]||!Number.isInteger(slot)||slot< -1||slot>=p.bag.length)return false;
 const owner=slot<0?-1:p.gear.indexOf(slot);
 if(owner>=0)p.gear[owner]=p.gear[i];
 p.gear[i]=slot;return true
}
function bonuses(p){
 return p.skills.map((m,i)=>{
   const kit=items[p.bag[p.gear[i]]]?.[3]||{};
   const core=has(m,0),mid=has(m,2),high=has(m,4);
   return {
     hp:(level(p.xp)-1)*5+(kit.hp||0)+(mid?[20,0,18][i]:0),
     power:(kit.power||0)+(high&&i===0?8:0),
     haste:(kit.haste||0)+(high&&i!==0?10:0),guard:kit.guard||0,
     counter:i===0&&core?12:0,survey:i===1&&mid?38:23,marks:i===1&&core?4:3,
     post:i===2&&core?20:0,
     link:has(m,1)?{...links[i],uses:has(m,5)?2:1,carry:has(m,3)?.25:0}:null
   }
 })
}
root.TrailGrowth={thresholds,items,trees,links,has,spent,level,restore,award,train,equip,bonuses}
})(typeof window!=='undefined'?window:module.exports);
