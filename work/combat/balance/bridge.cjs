const old=require('../../battle/battle.js');
exports.BellBattle=(mode,notify)=>{
 const g=old.BellBattle(mode,notify);
 return {...g,s:new Proxy(g.s,{get:(o,k)=> k==='enemies'?[{i:0,...o.boss}]:o[k]})}
}
