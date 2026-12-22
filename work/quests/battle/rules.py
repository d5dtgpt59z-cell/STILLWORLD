from edit import *
edit("combat/battle.js",[
("const partyHits=new Set([", (d/'data.js').read_text()+"""const partyHits=new Set(['sawdust','whiteout','mailbag','embers','bleed','overtone','washout','copies',"""),
("Object.entries(guardians)","Object.entries(champions)"),
("return guardians[id]?", "return champions[id]?"),
("guardians[e.id]?", "champions[e.id]?"),
("const guardian=guardians[b.id]","const guardian=champions[b.id]"),
("guardians,guardianMoves,partyHits,phasePower","guardians,guardianMoves,partyHits,phasePower,champions,quests,trialMoves,signatures"),
("   p.guardStart=", """   if(b.signature===true){
     p.signature=signatures[p.hero];
     p.label=p.signature.name
   }
   p.guardStart="""),
("const s={id,mode,team,chapter,prepared,", "const s={id,mode,team,chapter,quest:quests[id]||null,prepared,"),
("   if(key==='weigh')", """   if(key==='dredge')index=team.filter(living).reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b).i;
   if(key==='weigh')"""),
("   const commands=[", """   if(p.signature&&!special[1]){
     const copy=s.imprint.damage+imitation;
     special[0]=[
       'Counter for '+(116+counterBonus)+'.\\nRegain 30% Time on return.',
       'Deal '+survey+'. Expose ×'+marks+'.\\nDrain 30% of foe Time.',
       (counter?'Relay for '+relay:'Return for '+direct)+'.\\nHeal all allies by 24 HP.',
       'Split returns '+splitPower+'.\\nWard each ally for 24 HP.',
       'Fire a '+boltPower+' damage shot.\\nStore two more shots.',
       'Deal '+tonePower+'. Drain 25% Time.\\nAllies gain 16% Time.',
       'Hit '+(44+salvage)+'. Repair '+(42+salvage)+' HP.\\nOthers recover 32 HP.',
       'Copy '+s.imprint.name+'.\\nHit '+(s.imprint.area?'all':'one')+' for '+copy+' then '+Math.round(copy/2)+'.'
     ][p.hero]
   }
   const commands=["""),
("     {key:p.skill,name:p.label,info:special[0],","     {key:p.skill,name:p.label,signature:p.signature,info:special[0],"),
("       threat?.key==='refrain'?", """       threat?.target===i&&threat.key==='mallet'?'Take 25%. Expose the\\nmill for three hits.':
       threat?.target===i&&threat.key==='wick'?'Take 25%. Stop the stag\\nfrom healing.':
       threat?.target===i&&threat.key==='kickback'?'Take 25%. Stop the pump\\nfrom gaining time.':
       threat?.key==='overtone'?'Take 25%. Keep your time\\nwhen the pipes sound.':
       threat?.key==='refrain'?"""),
("   if(cmd.link){","""   if(cmd.signature)s.action.signature=cmd.signature;
   if(cmd.link){"""),
("if(key==='mimic')a.title='Mimic   ·   '+a.copy.name","if(key==='mimic')a.title=p.label+'   ·   '+a.copy.name"),
("   if(marked)e.mark--;", """   if(marked){
     e.mark--;
     if(e.id==='vow1'&&e.hp>damage)slowAll(.12)
   }"""),
("if(!guarded&&key==='sap'&&e.hp<e.max){\n     const heal=Math.min(36,e.max-e.hp);", """if(!guarded&&(key==='sap'||key==='wick')&&e.hp<e.max){
     const heal=Math.min(key==='wick'?60:36,e.max-e.hp);"""),
("if(!guarded&&key==='express')","if(!guarded&&(key==='express'||key==='kickback'))"),
("e.id==='parasol'||e.intent.key==='refrain')","e.id==='parasol'||key==='refrain'||key==='overtone')"),
("e.intent.key==='refrain'?.15:.30", "key==='refrain'||key==='overtone'?.15:.30"),
("if(['deadbolt','recall'].includes(t.key)", """if(t.key==='wick'&&a.defense.split>=0)expose(e,2);
   if(['mallet','deadbolt','recall'].includes(t.key)"""),
(" function wind(i){",""" function advanceTeam(amount,only=null){
   for(const p of team)if(p.hp&&p.time<1&&(!only||only===p)){
     p.time=Math.min(1,p.time+amount);
     if(p.time===1&&!s.ready.includes(p.i))s.ready.push(p.i);
     emit('status',{target:p.i,label:p.time===1?'Ready':'Time +'+Math.round(amount*100)+'%'})
   }
 }
 function wind(i){"""),
("       harmEnemy(e,44+salvage,p.i);repair(team[a.repair],42+salvage);s.freeze=.04;break;", """       harmEnemy(e,44+salvage,p.i);
       if(e.id==='vow6'&&team[a.repair].hp<team[a.repair].max)expose(e,2);
       repair(team[a.repair],42+salvage);
       if(a.signature)for(const ally of team)if(ally.i!==a.repair)repair(ally,32);
       s.freeze=.04;break;"""),
("case 'mimic':replay(a);s.freeze=.05;break;", """case 'mimic':
       replay(a);
       if(e.id==='vow7'&&a.copy.key)expose(e,3);
       s.freeze=.05;break;"""),
("case 'build':wind(p.i);break;","""case 'build':
       wind(p.i);
       if(a.signature){s.bolts++;a.bolt=e.i}
       break;"""),
("       slowAll(.25);s.freeze=.04;break;","""       slowAll(.25);
       if(e.id==='vow5')expose(e,2);
       if(a.signature)advanceTeam(.16);
       s.freeze=.04;break;"""),
("case 'map':harmEnemy(e,survey,p.i,true);expose(e,marks);s.freeze=.033;break;", """case 'map':
       harmEnemy(e,survey,p.i,true);expose(e,marks);
       if(a.signature)drain(e,.30);
       s.freeze=.033;break;"""),
("case 'split':s.split=true;emit('status',{target:p.i,label:'Split'});break;", """case 'split':
       s.split=true;emit('status',{target:p.i,label:'Split'});
       if(a.signature)for(const ally of team)if(ally.hp&&!(ally.ward>=24)){
         ally.ward=24;emit('status',{target:ally.i,label:'Ward 24'})
       }
       break;"""),
(" function slowAll(amount){\n   for(const e of enemies)if(e.hp&&e.time>0){",""" function slowAll(amount){
   for(const e of enemies)drain(e,amount)
 }
 function drain(e,amount){
   if(e.hp&&e.time>0){"""),
("   // A returned Postmark", """   const mail=a.returnType==='mail'||a.returnType==='relay';
   const anvil=a.returnType==='counter'||a.returnType==='relay';
   if(anvil&&team[venn].signature)advanceTeam(.30,team[venn]);
   if(mail&&team[pip].signature)for(const p of team)repair(p,24);
   if(mail&&a.key==='tariff')advanceTeam(.25);
   // A returned Postmark"""),
("       harmEnemy(enemies[a.bolt],boltPower,orrik);", """       harmEnemy(enemies[a.bolt],boltPower,orrik);
       if(id==='vow4')drain(enemies[a.bolt],.20);"""),
("     if(a.returnType&&!a.returned", """     if(a.signature&&a.key==='mimic'&&!a.echoed&&a.age>=a.impact+.29){
       a.echoed=true;
       for(const j of a.voices)if(enemies[j].hp)harmEnemy(enemies[j],Math.round(a.copy.damage/2),a.actor);
       s.freeze=.045
     }
     if(a.returnType&&!a.returned""")
])
