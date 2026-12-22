from rewrite import *
edit('combat/battle.js',[
 ("const lengths=", (d/'rules.js').read_text()+"const lengths="),
 ("s.pets=count<3?", "s.pets=[1,2,3].includes(bonuses.fieldSize)?"),
 ("   let [key,index]=foes[e.id].pattern[e.turn%foes[e.id].pattern.length];", """   let pattern=foes[e.id].pattern;
   if(e.id==='archive'){
     pattern=e.phase===1?guardians.archive.pattern:e.phase===2?
       [['recall',1],['shelter',0],['roll',-1],['recall',2]]:
       [['recall',2],['roll',-1],['recall',0],['roll',-1],['recall',1],['roll',-1]]
   }
   let [key,index]=pattern[e.turn%pattern.length];
   if(key==='weigh')index=team.reduce((best,p)=>p.hp>best.hp?p:best).i;"""),
 ("area=['toll','refract','night','refrain','spume','edict','audit','letters'].includes(key)", "area=partyHits.has(key)"),
 ("power*(e.phase===2?1.22:1)", "power*phasePower(e.id,e.phase)"),
 ("delay:period*(e.phase===2?.84:1)", "delay:period*(guardians[e.id]?[1,1,.91,.81][e.phase]:e.phase===2?.84:1)"),
 ("       threat?.key==='halt'", """       threat?.target===i&&['deadbolt','weigh','recall'].includes(threat.key)?'Take 25%. Expose the\\nfoe for three hits.':
       threat?.target===i&&['shelter','tug'].includes(threat.key)?'Keep your gauge. Expose\\nthe foe for two hits.':
       threat?.target===i&&threat.key==='sap'?'Take 25%. Stop Sap Draw\\nfrom healing the stag.':
       threat?.target===i&&threat.key==='express'?'Take 25%. Stop the train\\ngaining time.':
       threat?.key==='halt'"""),
 ("   const borrow=e.intent.key==='borrow'||e.intent.key==='halt';", """   const key=e.intent.key,borrow=['borrow','halt','tug','shelter'].includes(key);
   if(guarded&&key==='weigh')expose(e,3);
   if(!guarded&&key==='sap'&&e.hp<e.max){
     const heal=Math.min(36,e.max-e.hp);e.hp+=heal;
     emit('status',{target:-1,foe:e.i,label:'+'+heal+' HP'})
   }
   if(!guarded&&key==='express'){
     e.time=.30;emit('status',{target:-1,foe:e.i,label:'Haste'})
   }"""),
 ("   if(!t.area&&s.redirect){", """   if(t.key==='vent'||t.key==='roll')expose(e,t.key==='vent'?3:2);
   if(['deadbolt','recall'].includes(t.key)&&(s.redirect||a.defense.counter||a.defense.guard||a.defense.split>=0||a.defense.ward>=t.damage))expose(e,3);
   if(!t.area&&s.redirect){"""),
 ("   if(b.hp&&['keeper'", """   const guardian=guardians[b.id];
   if(guardian&&b.hp&&b.phase<=guardian.phases.length&&b.hp<=b.max*(1-b.phase/(guardian.phases.length+1))){
     const title=guardian.phases[b.phase-1];b.phase++;
     if(b.id==='archive'){b.turn=0;b.time=Math.min(.42,b.time)}
     plan(b);forecast();
     s.action={actor:-2,key:'phase',foe:0,title,age:0,duration:1.65,impact:.4,hit:true};
     emit('phase');return
   }
   if(b.hp&&['keeper'"""),
 ("create.rules={party,moves,foes,rooms,HZ,TONIC}", "create.rules={party,moves,foes,rooms,HZ,TONIC,guardians,guardianMoves,partyHits,phasePower}")
])
edit('encounter.js',[
 ("const opener=['winch'", "const guardian=BellBattle.rules.guardians[id];\n const opener=!!guardian||['winch'"),
 ("   if(id==='trawl')return", """   if(guardian)return s.intent.key==='recall'?'Guard or turn back Recall to expose the clock for three hits.':
     s.intent.area?'Guard '+s.intent.name+'. It hits every traveler.':guardian.tip;
   if(id==='trawl')return""")
])
edit('grove/scene.js',[
 ("postmaster:{width:470,height:390}", """postmaster:{width:470,height:390},
   leviathan:{width:504,height:424},briar:{width:488,height:404},
   diver:{width:484,height:404},conductor:{width:519,height:427},
   bailiff:{width:489,height:410},sentinel:{width:504,height:424},
   archive:{width:535,height:445}"""),
 ("hero.x+[0,-126,126][j],by=hero.y+(j?37:0)", "hero.x+[0,-126,126,0][j],by=hero.y+(j===3?129:j?37:0)")
])
