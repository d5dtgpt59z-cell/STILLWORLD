import sys, pathlib, re
D=pathlib.Path(__file__).resolve().parent
s=(D/'battle.base.js').read_text()
def edit(src,out):
 global s
 assert s.count(src)==1,(s.count(src),src)
 s=s.replace(src,out)
def reedit(src,out):
 global s
 s,n=re.subn(src,out,s)
 assert n==1,(n,src)
# Earlier gates. Bell Bridge remains the tutorial, two-party core.
for id,hp in {
 'breaker':1340,'inspector':1430,'regent':1820,'postmaster':1170,
 'leviathan':1890,'briar':1980,'diver':2140,'conductor':2210,'bailiff':2280,'sentinel':2440,'archive':3060
}.items():reedit(r"("+id+r":\{name:'.*?',hp:)\d+",r"\g<1>"+str(hp))
for id,power in {
 'spume':34,'audit':37,'edict':39,'letters':37,
 'tug':95,'breakers':36,'sap':94,'seeds':35,'auger':114,'vent':42,'express':92,'steam':40,'weigh':126,'appeal':44,'deadbolt':132,'keyring':45,'shelter':136,'roll':50,'recall':150
}.items():reedit(r"("+id+r":\['.*?',)\d+,",r"\g<1>"+str(power)+',')
edit("const TONIC=105" if False else "const HZ=120, TONIC=105;",'''const HZ=120, TONIC=105;''')
edit('  rooms[id]=[id];foes[id]={name,hp,pattern,initial:.11};','  rooms[id]=[id];foes[id]={name,hp,pattern,initial:.17};')
edit("const count=[1,2].includes(bonuses.fieldSize)?bonuses.fieldSize:3;",'''const count=[1,2].includes(bonuses.fieldSize)?bonuses.fieldSize:3;
 const chapter=Number.isInteger(bonuses.chapter)&&bonuses.chapter>=1&&bonuses.chapter<=16?bonuses.chapter:1;
 const home=Math.max(0,chapter-8);
 const tonicHP=TONIC+5*Math.max(0,chapter-3);''')
edit(' const salvage=bonuses[noll]?.salvage||0,imitation=bonuses[hush]?.mimic||0;', ' const salvage=4*home+(bonuses[noll]?.salvage||0),imitation=2*home+(bonuses[hush]?.mimic||0);')
edit(' const boltPower=42+(bonuses[orrik]?.build||0),tonePower=30+(bonuses[vesper]?.tune||0);', ' const boltPower=42+3*home+(bonuses[orrik]?.build||0),tonePower=30+2*home+(bonuses[vesper]?.tune||0);')
edit(' const counterBonus=bonuses[venn]?.counter||0,post=bonuses[pip]?.post||0;', ' const counterBonus=4*home+(bonuses[venn]?.counter||0),post=bonuses[pip]?.post||0;')
edit(' const survey=bonuses[sable]?.survey||23,marks=bonuses[sable]?.marks||3;', ' const survey=2*home+(bonuses[sable]?.survey||23),marks=bonuses[sable]?.marks||3;')
edit(' const splitPower=83+(bonuses[morrow]?.split||0);',' const splitPower=83+4*home+(bonuses[morrow]?.split||0);')
edit(' const enemies=rooms[id].map((kind,i)=>{',''' // Only the three standalone roaming encounters grow with the journey.
 // The same species in scripted pairs keep the room-specific tuning.
 const wild=['parasol','ray','coffin'].includes(id)?Math.max(0,chapter-1):0;
 const road=wild*(count===3?1:count===2?.4:0);
 const enemies=rooms[id].map((kind,i)=>{''')
edit("id==='parasol'&&count===1?foes[kind].hp/2:foes[kind].hp;", "id==='parasol'&&count===1?foes[kind].hp/2:Math.round(foes[kind].hp*(1+.053*road));")
edit('max:hp,time:initial,turn:0,','max:hp,time:initial+.014*road,turn:0,')
edit('const s={id,mode,team,','const s={id,mode,team,chapter,tonicHP,')
edit("delay:period*(guardians[e.id]?[1,1,.91,.81][e.phase]:e.phase===2?.84:1),","delay:period*(guardians[e.id]?[1,.93,.86,.78][e.phase]:e.phase===2?.84:1-.012*road),")
edit('Restore up to 105 HP.',"Restore up to '+tonicHP+' HP.")
edit('Math.min(q.max-q.hp,TONIC)','Math.min(q.max-q.hp,tonicHP)')
edit('Math.min(.42,b.time)','Math.min(.53,b.time)')
edit("blaze:amount+' fire damage to every foe.',","blaze:amount+' fire damage to all.'+(evolved?' Drain 25% Time.':''),")
edit('     s.freeze=.071','''     if(trick==='blaze'&&evolved)slowAll(.25);
     s.freeze=.071''')
(D/'tuned.js').write_text(s)
edit(' const team=Array.from({length:count},(_,i)=>{',''' const prepared=bonuses.prepared===true;
 const team=Array.from({length:count},(_,i)=>{''')
edit('time:party[i][4],skill','time:Math.min(1,party[i][4]+(prepared?.25:0)),skill')
edit(' const s={id,mode,team,chapter,tonicHP,enemies,boss:enemies[0],ready:[0],actor:0,',''' // A prepared party may open with two full gauges. Maintain slot order
 // so cycling, free summons and the next command see the same queue.
 const ready=team.filter(p=>p.time===1).map(p=>p.i);
 const s={id,mode,team,chapter,prepared,tonicHP,enemies,boss:enemies[0],ready,actor:ready[0],''')
edit('damage:Math.min(100,t.damage),','damage:Math.min(100+12*home,t.damage),')
(D/'tuned.js').write_text(s)
edit("audit:['Roll Call',37,5.1]","audit:['Roll Call',28,4.64]")
edit("spume:['Spray',34,5.25]","spume:['Spray',29,4.90]")
edit("const boltPower=42+3*home+(bonuses[orrik]?.build||0),tonePower=30+2*home+(bonuses[vesper]?.tune||0);","const boltPower=42+6*home+(bonuses[orrik]?.build||0),tonePower=30+5*home+(bonuses[vesper]?.tune||0);")
edit("imitation=2*home+(bonuses[hush]?.mimic||0);","imitation=4*home+(bonuses[hush]?.mimic||0);")
edit("Math.min(100+12*home,t.damage)","Math.min(100+13*home,t.damage)")
(D/'tuned.js').write_text(s)
edit("deadbolt:['Deadbolt',132,5.15,","deadbolt:['Deadbolt',120,5.15,")
edit("const boltPower=42+6*home","const boltPower=42+7*home")
edit("tonePower=30+5*home","tonePower=30+6*home")
(D/'tuned.js').write_text(s)
edit('const home=Math.max(0,chapter-8);','''// Direct attacks improve with XP and equipment. Fixed skill values
 // also grow as the travelers return. Pip already scales with the
 // forecast damage of the reflected attack.
 const returnSteps=Math.max(0,chapter-8);''')
s=s.replace('*home','*returnSteps')
edit('time:Math.min(1,party[i][4]+(prepared?.25:0)),skill','time:Math.min(1,party[i][4]+(prepared ? .25 : 0)),skill')
edit('const wild=[\'parasol\',\'ray\',\'coffin\'].includes(id)?Math.max(0,chapter-1):0;','''const wild=['parasol','ray','coffin'].includes(id);''')
edit('const road=wild*(count===3?1:count===2?.4:0);','''const road=wild ? (chapter-1)*[0,0,.4,1][count] : 0;''')
edit("const hp=id==='tidebell'&&kind==='ray'?610:id==='parasol'&&count===1?foes[kind].hp/2:Math.round(foes[kind].hp*(1+.053*road));","""const hp=id==='tidebell'&&kind==='ray'?610:
     id==='parasol'&&count===1?foes[kind].hp/2:
     Math.round(foes[kind].hp*(1+.053*road));""")
edit("if(hush>=0)s.imprint={name:t.name,damage:Math.min(100+13*returnSteps,t.damage),area:t.area,key:t.key};","if(hush>=0)s.imprint={name:t.name,damage:t.damage,area:t.area,key:t.key};")
edit('let fraction=0,steps=0;', 'let fraction=0,steps=0;')
edit('if(hush>=0)s.imprint={name:t.name,damage:t.damage,area:t.area,key:t.key};','if(hush>=0)s.imprint={name:t.name,damage:returnSteps?t.damage:Math.min(100,t.damage),area:t.area,key:t.key};')
edit("blaze:amount+' fire damage to all.'+(evolved?' Drain 25% Time.':''),", "blaze:amount+' fire damage to all.'+(evolved?' Drain 25% Time.':''),")
(D/'tuned.js').write_text(s)
