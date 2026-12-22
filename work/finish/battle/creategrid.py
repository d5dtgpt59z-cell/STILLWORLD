from rewrite import *
s=(d/'grid.cjs').read_text()
start=s.index(' if(weak.hp')
end=s.index('for(const id of encounters)',start)
s=s[:start]+''' const {guard,mend,area,haste}=policy;
 const protect=guard&&!commands[2].disabled&&s.threat.target===s.actor&&
   ['weigh','tug','shelter','deadbolt','recall','express'].includes(s.threat.key);
 if(weak.hp<=mend&&!commands[3].disabled&&(!protect||!weak.hp))return [3,weak.i];
 if(protect||s.threat.area&&e.time>=area&&!commands[2].disabled)return [2];
 if(!commands[1].disabled){
   if(hero===6)return [1,e.i];
   if(hero===7)return s.imprint.damage>actor.strength?[1,e.i]:[0,e.i];
   if(hero===1)return [1,e.i];
   if(hero!==5||e.time>haste)return [1]
 }
 return [0,e.i]
}
const policies=[
 {guard:false,mend:76,area:1,haste:.7},
 {guard:true,mend:76,area:1,haste:-1},
 {guard:true,mend:40,area:.4,haste:.5},
 {guard:true,mend:90,area:.6,haste:.24},
];
'''+s[end:]
s=s.replace('policies:[0,0,0]', 'policies:policies.map(()=>0)').replace('policy<3;policy++','policy<policies.length;policy++').replace("&&policy<2)continue","&&policy<policies.length-1)continue").replace('...tactic(g,policy)','...tactic(g,policies[policy])').replace('if(!s.result)s.result="loss";','assert(s.result);')
(d/'checkgrid.cjs').write_text(s)
