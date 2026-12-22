const path=require('node:path'),fs=require('node:fs'),cache=path.resolve(__dirname,'tuned.js');
let root=require(cache);const base=fs.readFileSync(cache,'utf8');
const picks=[];
for(const recall of [150,155,160,165])for(const chimes of [50,53,56])for(const phaseTime of [.53,.63,.7,.8])for(const phase3 of [.78,.75,.73]){
 const content=base.replace("recall:['Recall',150","recall:['Recall',"+recall).replace("roll:['Chimes',50","roll:['Chimes',"+chimes).replace("Math.min(.53,b.time)","Math.min("+phaseTime+",b.time)").replace("[1,.93,.86,.78]","[1,.93,.86,"+phase3+"]");
 const mod={exports:{}};
 new Function('module',content)(mod);
 require.cache[cache].exports=mod.exports;
 delete require.cache[require.resolve('./sim.cjs')];
 const {make,play,roads,wilds,G,Battle}=require('./sim.cjs');
 const v=(kind,mode,style='press',prepared=false)=>play('archive',Object.assign(make(15,kind),{prepared}),style,mode,0,.5);
 const press=[v('lean','wait'),v('lean','active'),v('lean','wait','press',true),v('lean','active','press',true)];
 const tactic=[v('lean','wait','read'),v('lean','active','read')];
 const basic=[v('rich','wait','attack'),v('rich','active','attack')];
 if([press[0],press[1],...tactic].every(q=>q.outcome==='win')&&basic.every(q=>q.outcome==='loss'))picks.push({recall,chimes,phaseTime,phase3,margin:Math.min(...press.map(r=>r.hp)),basic:basic.map(r=>r.left)});
}
console.log(picks.length);console.log(picks.sort((a,b)=>b.margin-a.margin).slice(0,6));
