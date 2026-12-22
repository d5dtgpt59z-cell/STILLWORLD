from pathlib import Path
base=Path('backup/source')
game=Path('../../outputs/STILLWORLD-First-Light')
def patch(f,changes,extra=''):
 s=(base/f).read_text()
 for a,b in changes:
  assert s.count(a)==1,(f,a)
  s=s.replace(a,b)
 (game/f).write_text(s+extra)
patch('game.js',[
('let outing=null','let townGate=null;\nlet outing=null'),
('function setOut(saved){','''function setOut(saved){
 // Preserve the actual approach point when leaving the same settlement.
 const hub=scene?.townHub?.();
 if(!saved&&hub&&townGate?.id===hub)saved=townGate.position;
 townGate=null;'''),
("travel=null;moveFocus();mix();","""travel=null;moveFocus();mix();
   if(dest?.hub&&dest.hub===scene.townHub?.()){
     townGate={id:dest.hub,position:dest.position};
     scene.landAt(dest.side);
     save();live(scene.goal());return
   }"""),
('book:scene?.snapshot?.(),who:', 'hub:scene?.townHub?.(),book:scene?.snapshot?.(),who:'),
('const next={version:1,stage,localRoad:', 'const next={version:1,stage,townGate:townGate?.id===scene?.townHub?.()?townGate:null,localRoad:'),
('stage=to;stageTime=0;','townGate=resume?.townGate||null;stage=to;stageTime=0;'),
('const api={c,im,keys,roam,','const api={c,im,keys,roam,\n  get battleTravel(){return travel&&{...travel.status(),map:geography()}},'),
("if(!travel&&outdoors()&&(k==='Tab'||", "if(!travel&&outdoors()&&(k==='Tab'||k==='KeyX'&&townGate&&townGate.id===scene.townHub?.()||"),
("if(travel&&!outing)return travel.reminder(()=>scene.goal());","if(travel&&!outing)return travel.reminder(()=>scene.goal());")
])
patch('towns.js', [('window.SliceTown=function(api,id,spawn) {','window.SliceTown=function(api,id,spawn,outlineOnly) {'),('  function inside(poly,x,y) {',"""  if(outlineOnly)return {art:id,bounds:edge,holes,scale:actorScale,spawn:bay?[794,790]:[805,853],
    name:bay?'Lantern Bay':'Cinderwick',stops:points.map(q=>[q.id,q.x,q.y,q.reach,q.ax,q.ay,q.id])};
  function inside(poly,x,y) {""")])
patch('neighborhoods/routes.js',[
("const dir=end==='door'?", "const dir=end==='door'?"),
("label:api.remote&&(id==='west'||id==='east')?'World map':labels[id]", "label:labels[id]"),
("const lock=!api.remote&&d==='room'", "const lock=d==='room'"),
("if(api.ok(k))use(nearest(stops(),walk.hero));", """if(k==='KeyX')use({id:side.part==='room'?'door':side.from,exit:true});
     else if(api.ok(k))use(nearest(stops(),walk.hero));"""),
("side={route,part,plan,picture,", "side={route,part,plan,picture,from:pos?.from==='east'||end==='east'?'east':'west',"),
("part:side.part,x:walk.hero.x", "part:side.part,from:side.from,x:walk.hero.x"),
("load(r,d==='street'?'room':'street','door');", "load(r,d==='street'?'room':'street','door',{from:side.from});"),
("if(!hidden)view.caption(near)", "if(!hidden)view.caption(near)"),
("return Object.assign(Object.create(base),{townWalk,", """// The live town remains the owner of its objective and chapter switches.
 function townHub(){return !side&&links.find(route=>route.main===area())?.id}
 function landAt(end){
   const route=links.find(r=>r.id===townHub());
   if(!route||!end)return;
   const [room,x,y,,dir]=route.ends.street[end];
   cross(()=>base.arrive(room,x,y,dir))
 }
 return Object.assign(Object.create(base),{townHub,landAt,townWalk,""")
])
patch('world/travel.js',[
("const destination=()=>map.pts.find(onward);","""const destination=()=>map.pts.find(onward)||map.pts.find(q=>q.id===context.hub);
 // Keep the live chapter authoritative. Walking straight back through the
 // marker resumes the same cobbles. A new approach uses that side's gate.
 const atHub=q=>q&&q.id===context.hub;
 const origin=valid&&saved.origin||[h.x,h.y];
 function approach(q){
   const dx=delta(h.x-q.x,W),dy=delta(h.y-q.y,H);
   return Math.abs(dx)>Math.abs(dy)?(dx<0?'west':'east'):dy<0?'east':'west'
 }
 function enterHub(q){
   const moved=hypot(delta(h.x-origin[0],W),delta(h.y-origin[1],H))>3;
   rest();
   returnHome({hub:q.id,side:moved?approach(q):null,position:{x:h.x,y:h.y,heading:h.heading,dir:h.dir,mode:h.mode}})
 }"""),
("if(!target)return 'Tab   Return to the story   ·   '+localGoal();", """if(!target)return 'Tab   Return   ·   '+localGoal();
   if(atHub(target)&&!onward(target)&&here()?.id===target.id&&!afloat()&&!flying()&&!onPier())
     return 'E   Enter '+target.name+'   ·   '+localGoal();
   if(flying())return 'I   Land near '+target.name+'   ·   Y   Map';"""),
("if(dest)return proceed(dest);", "if(dest)return proceed(dest);\n   if(atHub(q))return enterHub(q);"),
("onward(q)?'Enter '+q.name:allowed(q)?'Visit '+q.name", "onward(q)||atHub(q)?'Enter '+q.name:allowed(q)?'Visit '+q.name"),
("if(q&&!afloat()&&!allowed(q)&&!onward(q))", "if(q&&!afloat()&&!allowed(q)&&!onward(q)&&!atHub(q))"),
("return {below:below?.state(),deck:cabin?.info(),fromRoad,x:", "return {origin,below:below?.state(),deck:cabin?.info(),fromRoad,x:"),
("local,town:town?.townWalk?.()", "local,town:town?.townWalk?.()||town?.townSquare?.()"),
("const exit=()=>{town=null;local=null;h.help=1.8;rest();sync()};", "const exit=()=>{town=null;local=null;h.help=1.8;rest();sync();commit()};"),
("""   // Remote town exits return to the same plotted location. Story rooms,
   // including shops with plot locks, still belong to the current chapter.
   const station={room:r.main,state:()=>({state:'walk'}),snapshot:()=>({}),arrive:exit};
   const record=pos||{id:r.id,part:'street'};""","""   const record=pos?.part==='square'?null:pos;"""),
('link.remote=true;',"""link.remote=true;
   const station=TownSquare(link,p,stage,r,q,approach(q),pos,exit);"""),
("if(town){if(k==='KeyX'){town=null;local=null;rest();sync();commit()}else town.key(k);return}", "if(town){town.key(k);return}"),
("if(k==='Tab'&&!h.atlas){rest();return returnHome()}", "if(k==='Tab'&&!h.atlas){rest();if(town){town=null;local=null;sync();commit();return}return returnHome()}"),
("get score(){return below?", "get score(){return town?town.score||'road':below?")
])
with (game/'neighborhoods/routes.js').open('a') as f:f.write(Path('square.js').read_text())
