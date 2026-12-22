from rewrite import *
s=(d/'experiment.cjs').read_text()
s=s.replace('const s=g.s,','const {delay,mend,aoe,haste,urgency}=policy;const s=g.s,').replace('critical=weak.hp<=(policy<3?76:s.threat.damage+1)','critical=weak.hp<=mend').replace('&&(!policy||s.actor!==s.threat.target||!weak.hp)','&&(s.actor!==s.threat.target||!weak.hp)').replace('if(policy&&!commands[2]','if(!commands[2]').replace("policy>=3&&!commands", "!commands").replace('actor.hp<=(policy===3?50:policy===4?100:160)','actor.hp<=aoe&&e.time>=urgency').replace('policy===1||e.time>(policy===2?.26:policy<3?.7:.25)','e.time>haste')
s=s[:s.index('for(const id of encounters.slice')]+'''const id='archive',p=journey(id),mode='active';
for(const delay of [7,8,9,10,11,12,13,14]) {
 const rows=[];
 const parties=['154','417','451','514','541'];
 for(const mend of [40,50,60,70,80,90,100,110,120,130,140])for(const aoe of [0,35,75,100,125,230])for(const urgency of [0,.4,.6,.75,.9])for(const haste of [.24,.5,.7,1]){
   let won=[];
   for(let a of parties){
     p.lineup=Array.from(a,Number);
     const g=Battle(mode,()=>{},id,G.bonuses(p)),s=g.s;
     let count=0;
     for(let frame=0;frame<5200&&!s.result;frame++){
       if(!g.canAct())count=0;
       else if(++count>=delay){assert(g.choose(...tactic(g,{delay,mend,aoe,haste,urgency})));count=0}
       g.tick(.05)
     }
     if(s.result==='win')won.push(a);
   }
   if(won.length===parties.length){console.log({delay,mend,aoe,haste,urgency});process.exit()}
   rows.push({won,delay,mend,aoe,haste,urgency});
 }
 for(const party of parties)console.log(party,rows.find(r=>r.won.includes(party)));
}
'''
(d/'tune.cjs').write_text(s)
