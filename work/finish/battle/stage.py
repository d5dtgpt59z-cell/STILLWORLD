from rewrite import *
edit('combat/puppet.js',[
 ("   if(id==='postmaster')return PostmasterPoses", "   if(window.GuardianArt?.plates[id])return GuardianArt.rig(im,id,{hold,ramp});\n   if(id==='postmaster')return PostmasterPoses"),
 ("const postal=id==='postmaster',warden", "const guardian=BellBattle.rules.guardians[id],postal=id==='postmaster',warden"),
 ("phase=(keeper||warden||postal)", "phase=(keeper||warden||postal||guardian)"),
 ("||postal&&a.key==='stamp'", "||postal&&a.key==='stamp'||guardian&&['tug','sap','auger','express','deadbolt'].includes(a.key)"),
 ("if(id==='choir'||id==='regent'||postal){", "if(id==='choir'||id==='regent'||postal||guardian){"),
 ("if(fall>.30&&!postal)", "if(fall>.30&&!postal&&!guardian)"),
 ("if(eye)light(...eye,postal?", "if(guardian&&bell)light(...bell,64,guardian.tint,.15+.16*b.time+(act?.19:0));\n       if(guardian&&eye)light(...eye,23,guardian.tint,.41+.23*b.time);\n       else if(eye)light(...eye,postal?")])
edit('combat/scene.js',[
 (" const boss=BellScene.bosses[room];", """ const boss=BellScene.bosses[room];
 const guardian=BellBattle.rules.guardians[room];
 const backgrounds={pilgrim:'pilgrim',saltmead:'saltmead',lanterns:'lanterns',crossing:'rootBridge',
   beacon:'beacon',pressure:'soundingGallery',siding:'sidingLate',scales:'scalesLate',threshold:'gateLate',measure:'measure'};"""),
 ("chapter===8?im.returnArena:null;", "chapter===8?im.returnArena:guardian?im[guardian.arena]:chapter>=9?im[backgrounds[chamber]||chamber]:null;"),
 ("const hue=harbor?'#5beeff'", "const hue=guardian?guardian.tint:harbor?'#5beeff'"),
 ("if(s.boss.phase===2)box(0,0,960,384,grad(0,384,['#ba321f71'", "if(s.boss.phase===3)box(0,0,960,384,grad(0,384,['#ffb93650','#c54d2472','#54154063']));\n       if(s.boss.phase===2)box(0,0,960,384,grad(0,384,['#ba321f71'"),
 (" governor:{width:507", """ leviathan:{width:431,reach:201,anchors:{leviathan:[211,228,350,217,228,131,372,347]}},
 briar:{width:443,reach:208,anchors:{briar:[216,225,352,213,237,114,374,340]}},
 diver:{width:445,reach:195,anchors:{diver:[212,215,363,214,242,117,374,351]}},
 conductor:{width:458,reach:214,anchors:{conductor:[220,226,369,213,242,121,373,385]}},
 bailiff:{width:421,anchors:{bailiff:[204,219,345,216,229,133,373,346]}},
 sentinel:{width:426,reach:192,anchors:{sentinel:[215,212,348,225,238,117,373,376]}},
 archive:{width:426,anchors:{archive:[216,215,355,210,244,135,373,379]}},
 governor:{width:507""")])
edit('combat/guide.js',[
 ("const {foes,moves}=BellBattle.rules;", "const {foes,moves,guardians,guardianMoves,partyHits,phasePower}=BellBattle.rules;"),
 (" const all=Object.keys(entries);", """ for(const [id,g] of Object.entries(guardians))entries[id]=[g.place,g.note,g.arena,g.tint];
 for(const [move,values] of Object.entries(guardianMoves))hints[move]=values[3];
 const all=Object.keys(entries);"""),
 ("const [left,y,k]={postmaster:", "const [left,y,k]=guardians[id]?[-31,-55,1]:{postmaster:"),
 ("const shift={postmaster:", "const shift=guardians[id]?.5:{postmaster:"),
 ("'Defeated':stage===2?", "'Defeated':stage===3?'Phase III':stage===2?"),
 ("base*(stage===2?1.22:1)", "base*phasePower(id,stage)"),
 ("['refract','toll','night','refrain','spume','audit','edict','letters'].includes(k)", "partyHits.has(k)"),
 ("     const note={stamp:", "     const note=guardians[id]?(partyHits.has(move)?'Strikes the party':'Can be redirected'):{stamp:")])
edit('combat/hud.js',[
 (" const staged=s=>", """ const {guardians}=BellBattle.rules;
 for(const [id,g] of Object.entries(guardians))travelers[id]={place:g.placeWin,resume:g.resume,loss:g.loss,win:g.win};
 const staged=s=>"""),
 ("e.phase===2?red:gold", "e.phase>=2?red:gold"),
 ("if(b.phase===2){", "if(b.phase>=2){"),
 ("centered('Phase II',px+49,66,red);", "centered(b.phase===3?'Phase III':'Phase II',px+49,66,red);"),
 ("   words('Party',497,396,gold,2);", """   const full=s.pet&&s.team.length===3;
   if(full)words(s.pet.used?s.pet.name+'   ·   Used':'6   Summon',491,396,s.pet.used?muted:gold);
   else words('Party',497,396,gold,2);"""),
 ("16*(3-s.team.length-(s.pet?1:0))", "16*(full?0:3-s.team.length-(s.pet?1:0))"),
 ("   if(s.pet){", "   if(s.pet&&!full){"),
 ("icon(badge,p.ward?548:579,y+5);", "icon(badge,579,y+5);"),
 ("if(p.ward)words('+'+p.ward,618,y+6,aqua,1,'right');", "if(p.ward)centered('+'+p.ward,778,y+7,aqua,.85);"),
 ("     if(a.actor===-2&&s.id==='postmaster')", """     if(a.actor===-2&&guardians[s.id])return [a.title,s.id==='archive'&&s.boss.phase===3?'Guard the chimes. Turn\\nback Recall.':'Strikes come faster and\\nhit harder.'];
     if(a.actor===-2&&s.id==='postmaster')"""),
 ("       if(t.key==='letters')", """       if(guardians[s.id]&&t.area)return [a.title,({breakers:'A wave strikes the party.',seeds:'Seeds rain down on everyone.',
         vent:'Steam hits everyone. The\\nvisor opens for three hits.',steam:'Cinders fall on the party.',appeal:'The scales scatter every\\npetition at once.',
         keyring:'The keys swing across\\nthe party.',roll:'Chimes hit everyone. The\\nclock opens for two hits.'})[t.key]];
       if(t.key==='letters')"""),
 ("     if(threat.key==='curtain')", """     if(['weigh','recall','deadbolt'].includes(threat.key))return 'Guard to expose for 3 hits';
     if(threat.key==='sap')return 'Guard to stop Sap Draw';
     if(threat.key==='express')return 'Guard to slow the train';
     if(threat.key==='tug'||threat.key==='shelter')return 'Guard to keep your time';
     if(threat.key==='curtain')"""),
 ("const detail=(pet.trick", "const detail=blocked||(pet.trick")])
