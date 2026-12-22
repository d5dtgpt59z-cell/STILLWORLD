const {make,play,roads,wilds,G,Battle}=require('./sim.cjs');
const id='archive';
for(const setting of ['lean','trained','spent','rich'])for(const mode of ['wait','active'])for(const pre of [false,true]){
 let gear=make(15,setting);gear.prepared=pre;
 const r=['attack','press','read'].map(k=>play(id,gear,k,mode,0,.5));
 console.log(setting,mode,pre,r.map(q=>[q.outcome==='win'?q.hp:'L'+q.left,q.max,q.commands,q.turns,q.seconds].join('/')).join('  '));
}
