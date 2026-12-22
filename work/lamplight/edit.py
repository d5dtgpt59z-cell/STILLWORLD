from pathlib import Path
root=Path('../../outputs/STILLWORLD-First-Light')
def edit(file,*changes):
 s=(Path('backup/source')/file).read_text()
 for a,b in changes:
  assert s.count(a)==1,(file,a,s.count(a))
  s=s.replace(a,b)
 (root/file).write_text(s)
edit('childhood.js',
 (" function draw(){",Path('hands.js').read_text()+" function draw(){"),
 ("   if(!api.reduced){","   if(b.minutes)clockwork(cam,top);\n   if(!api.reduced){"),
 ("let acting=0,spokenAt=0;", "let acting=0,spokenAt=0,idle=0;"),
 ("'Help Dad set the tower seven minutes fast.'","near()?(idle>=12?'The ferry run takes seven minutes.':'Set the tower clock ahead.'):'Find Dad by the tower.'"),
 ("'Knock again.'","idle>=9?'Two knocks mean you’re ready.':'Remember Dad’s signal.'"),
 ("const near=()=>b.step===3?", "const near=()=>b.step===1?b.x>=345&&b.x<=575:b.step===3?"),
 ("if(k==='KeyX'){adult();return}", "if(k==='KeyX'&&!line){adult();return}"),
 ("if(line){if(api.ok(k))","if(line){if(api.ok(k))"),
 ("wave=.6;", "idle=0;wave=.6;"),
 ("Math.abs(b.x-490)<85","b.x>=345&&b.x<=575"),
 ("Math.abs(b.x-1210)<85","Math.abs(b.x-1305)< ninety".replace(' ninety','94')),
 ("b.step===1?b.x", "b.step===4?b.x>1120&&b.x<1395:b.step===1?b.x"),
 ("First one to the far post carries the letters!", "Last one to the far post carries my bag!"),
 ("You win! I’ll carry the pie.':'I win! You can still carry Dad’s note.","You win! I’ll carry it. I should’ve left the rocks at home.':'I win! Mind the rocks. They’re for skipping."),
 ("t+=dt;wave-=dt;", "t+=dt;idle+=dt;wave-=dt;"),
 ("moving=!!dir;if(!moving)return;", "moving=!!dir;if(!moving)return;idle=0;"),
 ("const cam=Math.round(Math.max(0,Math.min(480,b.x-470))),x=b.x-cam;", """const cam=Math.round(Math.max(0,Math.min(480,b.x-470)));
   const speaker={'Mrs. Fenn':415,Bryn:bryn,Dad:1305}[who];
   const staged=line&&speaker&&Math.abs(b.x-speaker)<80;
   const x=(staged?speaker+(who==='Mrs. Fenn'?83:-78):b.x)-cam;"""),
 ("c.scale(facing,1);","c.scale(staged?(x+cam<speaker?1:-1):facing,1);"),
 ("   railing(cam,top);","""   if(b.step>=4&&b.won!=null){
     const pos=b.won?bryn-cam:x,base=b.won?paving(bryn)-top-6:feet;
     c.save();c.translate(pos+(b.won?19:-18),base-49);
     c.rotate(api.reduced?0:.12*Math.sin(tread/10));c.fillStyle='#2c1927';c.fillRect(-17,-9,34,26);
     c.fillStyle='#9c492b';c.fillRect(-15,-7,30,22);c.fillStyle='#e6a451';c.fillRect(-15,-6,30,7);
     c.fillStyle='#ffe399';c.fillRect(-3,-1,6,6);c.restore()
   }
   railing(cam,top);"""),
 ("'W / S    Set clock    + '","'W −    S +      Clock   + '"),
 ("if(line){\n     band", "if(line){\n     band"),
 ("band(235,20,490,38);c.fillText('LARKWELL     •     '+goal(),480,45,468);","if(!line){const left=b.step>=4?20:235;band(left,20,490,38);c.fillText('LARKWELL     •     '+goal(),left+245,45,468)}"))
edit('combat/battle.js',
 (' function harmEnemy(e,base,source,ignoreMark=false){',Path('parts.js').read_text()+' function harmEnemy(e,base,source,ignoreMark=false){'),
 ('   s.best=Math.max(s.best,damage);',"""   s.best=Math.max(s.best,damage);
   seam(e,source,marked);
   if(!e.hp&&e.i===1&&['mine','chorus','tidebell'].includes(id))crack(s.boss);"""),
 ("   if(t.key==='vent'||t.key==='roll')","""   if(id==='diver')e.openValve=t.key==='vent';
   if(t.key==='vent'||t.key==='roll')"""),
 ('   // Catch the last instruction',"""   if(defended&&!t.area&&['bridge','winch','governor','leviathan','bailiff','postmaster','stoker'].includes(id))crack(e);
   if(e.part?.left===0&&id==='briar'&&t.key==='sap'){
     repair(team[t.target],52);emit('status',{target:-1,foe:0,label:'Sap reversed'});return
   }
   if(e.part?.left===0&&id==='bailiff'&&t.key==='appeal'){
     harmEnemy(e,Math.round(t.damage*2),0,true);return
   }
   if(id==='conductor'&&t.key==='express'&&e.part?.left)e.part.left=e.part.max;
   // Catch the last instruction"""),
 ("   if(key==='backdraft'&&e.jammedBy!=null){","""   if(e.part?.left===0){
     const weaken={mine:'coals',warden:'*',chorus:'*',leviathan:'tug',governor:'halt',stoker:'backdraft',diver:'auger',conductor:'express'};
     if(weaken[id]===key||weaken[id]==='*')e.intent.damage=Math.ceil(e.intent.damage*.6);
     if(id==='briar'&&key==='sap'){e.intent.name='Reverse Sap';e.intent.damage=0}
     if(id==='bailiff'&&key==='appeal')e.intent.name='Backlash'
   }
   if(key==='backdraft'&&e.jammedBy!=null){"""),
 ("if(b.id==='archive'){b.turn=0;", """if(b.id==='archive'){
       if(b.part){
         const phase=b.phase;
         Object.assign(b.part,{name:phase===2?'Conduit':'Relay',max:2,left:2,
           hint:phase===2?'Hit exposed seams':'Block Stay'})
       }
       b.turn=0;"""),
 ("   if(defended&&!t.area&&['bridge'", """   if(defended&&t.key==='recall'&&e.phase===3)crack(e);
   if(defended&&!t.area&&['bridge'"""),
 ("['briar','archive','clerk','warden'].includes(id)","['briar','archive','clerk','warden'].includes(id)&&e.phase<3"))
edit('combat/hud.js',
 ("if(a.saved>=0)return [a.title,'The double takes the hit.'];","""if(s.boss.part?.left===0&&t.key==='appeal')return ['Backlash','The scales strike back.'];
       if(s.boss.part?.left===0&&t.key==='sap')return ['Reverse Sap','The roots heal the target.'];
       if(a.saved>=0)return [a.title,'The double takes the hit.'];"""),('   // Key legends are text, not buttons.',"""   if(b.part&&b.hp&&!action&&!f.note){
     const q=b.part;
     const tip=q.left?q.name+' '+q.left+'   ·   '+q.hint:q.name+' broken   ·   '+q.reward;
     const w=Math.min(354,width(tip)+26);
     plate(12,344,w,32);
     centered(tip,12+w/2,352,q.left?gold:aqua,Math.min(1,(w-18)/width(tip)))
   }
   // Key legends are text, not buttons."""))
edit('machines.js',
 ('t,load,hit,hurt,col){','t,load,hit,hurt,col,broken){'),
 ('const swing=.1*sin','const swing=broken&&i===0?.91:.1*sin'),
 ('field=false,impact=0){','field=false,impact=0,broken=false){'),
 ('t,load,impact,flash,col);','t,load,impact,flash,col,broken);'),
 ('stage,recoil,false,hit);','stage,recoil,false,hit,b.part?.left===0);'))
edit('local-survey.js',('   function clear(x,y,r,hgt){',Path('detail.js').read_text()+'   function clear(x,y,r,hgt){'))
edit('grove/scene.js',('   extension?.light(room,t,shine,lamp);','   extension?.light(room,t,shine,lamp);\n'+Path('living.js').read_text()))
edit('combat/growth.js',('function restore(saved){',"""const retrofits=[
 [9,500,'Field bunks','Party HP +30','hp',30],
 [11,800,'Flywheel','Party haste +8%','haste',8],
 [13,1150,'Arc forge','Party attack +10','power',10]
];
function install(p){
 const n=p.refits||0,r=retrofits[n];
 if(!r||chapterOf(p)<r[0]||p.coins<r[1])return false;
 p.coins-=r[1];p.refits=n+1;return true
}
function restore(saved){"""),
(' restoreQuests(p,saved);',''' restoreQuests(p,saved);
 if(Number.isInteger(saved.refits))for(let i=0;i<saved.refits;i++)if(!install(p))break;'''),
(' return team\n}',""" for(const r of retrofits.slice(0,p.refits||0))for(const member of team)member[r[4]]+=r[5];
 return team
}"""),('root.TrailGrowth={','root.TrailGrowth={retrofits,install,'))
edit('world/deck.js',("if(room<0&&k!=='KeyV'", """if(room<0&&k==='KeyR'&&context.chapter>=9){
     stop();
     const r=TrailGrowth.retrofits[p.refits||0];
     const tell=text=>api.localLine('Workshop',text);
     if(!r)tell('All three fittings installed. Every traveler gains 30 HP, 8% haste and 10 attack.');
     else{
       const [chapter,cost,name,effect]=r;
       if(context.chapter<chapter)tell(name+' plans arrive in Chapter '+chapter+'. '+effect+'.');
       else if(p.coins<cost)tell(name+' costs '+cost+' coins. You have '+p.coins+'. '+effect+'.');
       else api.choose(name+'   '+effect+'   '+cost+' coins',['Later','Install'],i=>{
         if(i&&TrailGrowth.install(p)){api.fx('chest');api.checkpoint();tell(name+' installed. '+effect+' for the rest of the journey. '+p.coins+' coins left.')}
       })
     }
     return true
   }
   if(room<0&&k!=='KeyV'"""),
("'I   Decks     V   Crew     B   Workshop'","context.chapter>=9?'I  Decks   V  Crew   B  Lens   R  Upgrades':'I   Decks     V   Crew     B   Workshop'"))
edit('world/travel.js',('if(below||cabin||town)return below?.goal()||','if(below)return below.goal();\n   if(cabin||town)return '))
edit('game.js',('const state=current()?.state?.();',"""const state=current()?.state?.();
 if(state?.near&&state.monsters?.some(m=>m.slot===state.near))return '';"""),
 ('if(flags.rested)for(const b of party)b.haste+=12;',"""if(flags.rested)for(const b of party)b.haste+=12;
    for(const b of party){
      if(flags.echoRoute)b.power+=4;
      if(flags.lostMail)b.hp+=12;
      if(flags.fireKeeper)b[flags.leaveLamp?'hp':'haste']+=flags.leaveLamp?20:5
    }"""))
edit('world/depths.js',
 (" function supper(){"," function supper(){\n"+Path('table.js').read_text()),
 ("if(!film&&!hidden){\n     const px=ax(left", "if(!film&&!hidden&&id!=='relay'){\n     const px=ax(left"),
 ("if(id==='captain'){\n     const px=ax(.5)", """if(id==='galley'&&aboard(2)&&aboard(0)&&!film&&!hidden){
     const a=ax(left+(right-left)*612/844),b=ay(back)+43;
     for(let j=0;j<3;j++)box(a-11+j*9,b-17+R(sin(t*3+j)*2),4,9,color);
     lamp(a,b-14,17+5*sin(t*3),color);
     if(abs(x-670)<80&&y>338)type('W   Inspect',a,b-133,paper,.5,183)
   }
   if(id==='captain'){
     const px=ax(.5)"""),
 ("camp:['The last signal fire','Sit by the fire','nest','Surface']", """camp:['The last signal fire','Sit by the fire','nest','Surface'],
  loft:['Dead letter loft','Open the drum','galley','galley'],
  relay:['Return exchange','Send a signal','city','city']"""),
 ('const ship=()=>','const ship=()=>id==="loft"||'),
 ('const tag=()=>branch()',"""const hatch=()=>y<=338&&abs(x-670)<80&&(id==='city'||id==='galley'&&aboard(2)&&aboard(0));
 const tag=()=>hatch()?6:branch()"""),
 ('const dest=i=>i===5',"""const dest=i=>i===6?(id==='city'?'relay':'loft'):i===5"""),
 ('const seat=()=>!tag()',"""const seat=()=>id!=='relay'&&!tag()"""),
 ('const shipStops={',"""const shipStops={loft:'Release the catch',"""),
 (' function inspect(){',""" function inspect(){
   if(id==='loft')return scene([['Pip',flag('chuteKey')?'That did it. Try the drum in the middle.':'Hold the lever down. On the third knock I’ll pull the pin.'],['Venn','There. The middle drum’s open.']],()=>api.mark('chuteKey'));"""),
 (' function use(){',Path('fires.js').read_text()+""" function use(){
   if(id==='loft')return parcels();
   if(id==='relay')return relay();"""),
 ("case 'camp':return story('fireDeep',LiftLines.camp)","case 'camp':return watch()"),
 ('const bounds={','const bounds={loft:[.15,.85,.56,.81],relay:[.15,.85,.56,.81],'),
 ('if(sea)box(0,0,960,540',Path('room.js').read_text()+'   if(sea)box(0,0,960,540'),
 ("tag()===2?action()", "tag()===6?'Slip through':tag()===2?action()"),
 ("goal:()=>seat()?", "goal:()=>film?'':seat()?"))
edit('sequel/view.js',("ChapterLines[mail]='P0 '+letters[n-9];", """const replies=[
     ['V0 I saw that boy. He was using the other one to bail out the boat.','P0 Better put a pair of dry socks in with this.'],
     ['S0 Which fork? There are six on this map.','P0 Put a lamp in every one.'],
     ['S0 That’s a second-storey window.','V0 Then we’d better take the legs off.','P0 The piano’s or ours?'],
     ['V0 Do we start at the front or the back?','P0 We split up. I’ll meet you in the middle.'],
     ['S0 Ivo’s drawn a little circle round every pip.','P0 Count them again. One’s stuck in the fold.'],
     ['V0 Can we hold the boat till Friday?','P0 I’ll ask. Leave a space on the list for the baby.'],
     ['P0 Shall I put it out?','V0 Give them a minute to see us wave.'],
     ['V0 I used to dread the last stop.','P0 Why?','V0 After that I had to go home to an empty house.','P0 Give me your boots.']
   ];
   ChapterLines[mail]=['P0 '+letters[n-9],...replies[n-9]].join('\\n');"""))
