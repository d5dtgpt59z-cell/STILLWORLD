from pathlib import Path
def patch(path,edits):
    q=Path(path)
    s=q.read_text()
    for old,new in edits:
        if s.count(old)!=1: raise ValueError((path,old,s.count(old)))
        s=s.replace(old,new)
    q.write_text(s)
patch('combat/battle.js',[
("const moves={","const moves={\n  stamp:['Postmark',63,5.1],letters:['Dead Letters',24,5.35],"),
("const foes={","""const foes={
  postmaster:{name:'The Postmaster',hp:980,initial:.14,pattern:[
    ['stamp',0],['letters',-1],['stamp',1],['stamp',0],['letters',-1],['stamp',1]]},"""),
("governor:['regent']","governor:['regent'],postmaster:['postmaster']"),
(" const team=[0,1,2].map(i=>{",""" // Only an explicit field assignment reduces the team. Old equipment
 // lists may have fewer than three entries and still represent a full party.
 const count=[1,2].includes(bonuses.fieldSize)?bonuses.fieldSize:3;
 const team=Array.from({length:count},(_,i)=>{"""),
("const hp=id==='tidebell'&&kind==='ray'?610:foes[kind].hp;","const hp=id==='tidebell'&&kind==='ray'?610:id==='parasol'&&count===1?foes[kind].hp/2:foes[kind].hp;"),
("'spume','edict','audit'","'spume','edict','audit','letters'"),
("[index,(index+1)%3,(index+2)%3].find(i=>living(team[i]))","team.map((_,n)=>(index+n)%count).find(i=>living(team[i]))"),
("   s.freeze=a.returnType==='relay'?.1:.05;", """   // A returned Postmark splits the wax. Its own damage resolves before
   // the next two hits get their bonus, even on a relay through Venn.
   if(a.key==='stamp'&&(a.returnType==='mail'||a.returnType==='relay'))expose(e,2);
   s.freeze=a.returnType==='relay'?.1:.05;"""),
("'keeper','warden','choir','regent'","'keeper','warden','choir','regent','postmaster'"),
("title:b.id==='regent'?","title:b.id==='postmaster'?'Last collection':b.id==='regent'?")])
patch('encounter.js',[
("['winch','clerk','escort','governor']","['winch','clerk','escort','governor','postmaster']"),
("world=BellScene(c,im,paint,id,api.chamber,api.voyage);game=BellBattle(api.mode,signal,id,api.bonuses?.());s=game.s;","game=BellBattle(api.mode,signal,id,api.bonuses?.());s=game.s;\n   world=BellScene(c,im,paint,id,api.chamber,api.voyage,s.team.length);"),
("if(id==='governor')return","if(id==='postmaster')return s.intent.area?'Dead Letters hits both travelers. Guard to soften the blow.':'Redirect Postmark to break the seal. The next two hits deal 50% more damage.';\n   if(id==='governor')return"),
("info(!cmd?(s.started?", "info(!cmd?(s.team.length===1?'Pip is traveling alone.':s.started?")])
patch('combat/scene.js',[
("P,room,chamber,voyage){","P,room,chamber,voyage,fieldSize=3){"),
("const slots=[[574","const slots=fieldSize===1?[[707,347,1.34]]:\n   fieldSize===2?[[609,348,1.31],[792,325,1.29]]:[[574"),
("const tools={c,P,","const tools={c,im,P,"),
("governor:7})","governor:7,postmaster:8})"),
("chapter===7?im.spireArena:null;","chapter===7?im.spireArena:chapter===8?im.returnArena:null;"),
("for(const i of [1,0,2])heroPose", "for(const i of [1,0,2])if(s.team[i])heroPose"),
(" governor:{width:507"," postmaster:{width:438,reach:199,anchors:{postmaster:[218,226,368,220,249,121,374,386]}},\n governor:{width:507")])
patch('combat/effects.js',[("for(const i of [0,1,2]){","for(const i of slots.keys()){")])
patch('combat/field.js',[("id==='inspector'?'stamp':'night'","id==='inspector'||id==='postmaster'?'stamp':'night'")])
patch('grove/scene.js',[("governor:{width:516,height:408}","governor:{width:516,height:408},\n   postmaster:{width:470,height:390}")])
patch('combat/hud.js',[
("   governor:{","""   postmaster:{
     place:'The seal breaks.',resume:'Back to the train.',
     loss:'Redirect Postmark to break the seal.\\nGuard when Dead Letters comes.',
     win:['Pip, you can put the stamp down now.',null,'Look at that. He sorted them all\\nby hand.']
   },
   governor:{"""),
("const y=420+32*i", "const y=420+16*(3-s.team.length)+32*i"),
("if(a.actor===-2)return", "if(a.actor===-2&&s.id==='postmaster')return [a.title,'The Postmaster hits harder\\nand acts faster.'];\n     if(a.actor===-2)return"),
("if(t.key==='edict')return","if(t.key==='letters')return [a.title,'A volley of letters hits\\nthe party.'];\n       if(t.key==='edict')return"),
("if(s.id==='bridge'&&!s.relays", "if(s.id==='bridge'&&team.length===3&&!s.relays"),
("if(p.hero===2&&counter(s)", "if(p.hero===2&&threat?.key==='stamp'&&!commands[1].disabled)return command(1)+' to break the seal';\n   if(p.hero===2&&counter(s)"),
("const finisher=s.team[s.finisher??2];","const finisher=s.team[s.finisher??0];"),
("s.team.find(q=>q.hp)):{id:'sable'};","s.team.find(q=>q.hp)):s.team.length<3?s.team[0]:{id:'sable'};"),
("words(win?p.name:'Sable’s notes',","words(win?p.name:s.team.length<3?'Try again':'Sable’s notes',")])
patch('combat/guide.js',[
("   regent:['The Spindle'", "   postmaster:['The mail train','Pip tells me it can sort a hundred letters a minute. The ones without addresses go in its saddlebag.','returnArena','#ffa079'],\n   regent:['The Spindle'"),
("   surge:'Guard the charge", """   stamp:'Use Pip’s Redirect to return the stamp and split the seal. The next two hits deal 50% more damage. Add Venn’s Counter for a relay.',
   letters:'Dead Letters hits both travelers. Guard to take a quarter of the damage. At half health the Postmaster speeds up and hits harder.',
   surge:'Guard the charge"""),
("const [left,y,k]={breaker:", "const [left,y,k]={postmaster:[-31,-55,1],breaker:"),
("const shift={breaker:","const shift={postmaster:.5,breaker:"),
("const cap=id==='ray'", "const cap=id==='parasol'&&!live&&ids.includes('postmaster')?'149 or 298':id==='ray'"),
("'spume','audit','edict'","'spume','audit','edict','letters'"),
("const note={surge:", "const note={stamp:'Redirect to break the seal',letters:'Cannot be redirected',surge:")])
