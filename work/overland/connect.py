from pathlib import Path
def patch(name,changes):
 p=Path(name);s=p.read_text()
 for x,y in changes:
  if x not in s: raise ValueError(x)
  s=s.replace(x,y)
 p.write_text(s)
patch('index.html',[('<script src="game.js"></script>',"""<script src="world/land.js"></script>
<script src="world/stag.js"></script>
<script src="world/skiff.js"></script>
<script src="world/view.js"></script>
<script src="world/travel.js"></script>
<script src="game.js"></script>"""),('Y opens the map.', 'Y opens the map. Tab sets out across the world outdoors. V calls the stag. B calls the boat at the coast from Chapter III. I calls the airship from Chapter IX. G toggles the small map.')])
patch('game.js',[('let outing=null,copperRun=null;','''let outing=null,copperRun=null,travel=null,survey=null,terrain=null;
let compass=settings.compass!==false;
const outdoors=()=>!combat&&!film&&!dialogue&&!overlay&&!outing&&!transition&&scene&&!scene.field&&
 (isRoad(stage)||isTown(stage)&&!scene.state().inside||((stage==='bough'||voyage())&&scene.state().state==='walk'))&&!scene.interior?.()&&
 !scene.townWalk?.()&&!['engine','vault','hall','heart','trial','lock','cab','deep','under','bell','hold'].includes(scene.room);
function geography(){
 const broken=!!flags.broken;
 if(!terrain||terrain.broken!==broken)terrain=TideWorld.make(im,broken);
 return terrain
}
function surveyor(){return survey??=SurveyView(api)}
function bearing(){
 const chapter=TrailGrowth.chapterOf(growth),room=scene?.room,d=scene?.state?.()||{};
 const [x,y]=TideWorld.locate(stage,chapter,room,d);
 return {x,y,chapter,who:chapter===8&&!growth.reunited?'pip':'venn',room,dir:d.dir,heading:({N:0,E:Math.PI/2,S:Math.PI,W:-Math.PI/2})[d.dir]||0}
}
function setOut(saved){
 moveFocus();
 const back=()=>{travel=null;moveFocus();mix();save();live(scene.goal())};
 travel=WorldJourney(api,growth,bearing(),surveyor(),geography(),back,saved);
 if(!saved){save();mix();live(travel.goal())}
}
function roam(kind){
 const q=TrailGrowth.roam(growth,kind);
 if(!q)return;
 flags['saw_'+kind]=true;
 groveBattle(q,()=>{save();live(travel?.place()||scene.goal())})
}'''),('const current=()=>combat||outing||scene;','const current=()=>combat||outing||travel||scene;'),
('timing});','timing,compass});'),
("atlas?'road':atb?sound.score:outing?.music","atlas?'road':atb?sound.score:travel?'road':outing?.music"),
('version:1,stage,ridge:', 'version:1,stage,travel:travel?.bookmark(),ridge:'),
("if(foe&&stage==='copper')","if(foe?.roam){flags['met_'+id]=true;save()}\n else if(foe&&stage==='copper')"),
("scene?.destroy?.();combat?.destroy?.();","travel=null;scene?.destroy?.();combat?.destroy?.();"),
(" mix();save();\n if(!dialogue)live(places[route.indexOf(stage)])"," if(resume?.travel&&!dialogue&&!film)setOut(resume.travel);\n mix();save();\n if(!dialogue)live(travel?.goal()||places[route.indexOf(stage)])"),
('encounter.grove=true;','encounter.grove=!q.roam;'),
('const api={c,im,keys,','const api={c,im,keys,roam,get compass(){return compass},'),
('if(foe?.prepared)party.prepared=true;', 'if(foe?.prepared)party.prepared=true;\n    if(foe?.roam){party.roam=foe;party.fieldSize=foe.fieldSize}'),
('const note=!outing&&scene?.neighborhoodNote?.();','const note=!outing&&(travel||scene)?.neighborhoodNote?.();'),
('if(tab===10){questBook.draw();return}', 'if(tab===1){surveyor().chart(geography(),travel?.status()||bearing(),true);return}\n if(tab===10){questBook.draw();return}'),
('const place=(outing||scene)?.place?.()', 'const place=(outing||travel||scene)?.place?.()'),
('return {stage,film:film?', 'return {stage,travel:travel?.status()||null,compass,film:film?'),
(' else if(combat)combat.draw();', ' else if(combat)combat.draw();\n else if(travel)travel.draw(!!dialogue||!!overlay);'),
(' if(!paused&&!dialogue&&!overlay&&!combat&&wild?.active()){', ''' if(!travel&&!paused&&compass&&outdoors()&&isRoad(stage)){
   const p=bearing();surveyor().mini(geography(),p.x,p.y,p.heading,media.matches?0:clock)
 }
 if(!travel&&!paused&&!dialogue&&!overlay&&!combat&&wild?.active()){'''),
(' if(transition)return;\n if(paused&&tab===9)', ''' if(transition)return;
 if(k==='KeyG'&&!combat&&!film&&!overlay&&!dialogue){
   compass=!compass;preferences();live(compass?'Small map on':'Small map off');return
 }
 if(!paused&&!combat&&!dialogue&&!film&&!overlay){
   if(travel&&['KeyV','KeyI','KeyB','Tab','KeyX','KeyY'].includes(k)&&!(travel.inTown&&k==='KeyY')){
      travel.key(k);return
   }
   if(!travel&&k==='Tab'&&outdoors()){setOut();return}
 }
 if(paused&&tab===9)'''),
("else if(!combat&&ok(k)&&wild?.active())", "else if(!travel&&!combat&&ok(k)&&wild?.active())"),
("if(stage==='bough'||stage==='copper'||voyage())(outing||scene).ambient(dt);","if(travel)travel.ambient(dt);\n   else if(stage==='bough'||stage==='copper'||voyage())(outing||scene).ambient(dt);"),
(" if(wild&&!combat){"," if(wild&&!combat&&!travel){"),
("validKeys.add('KeyL');","for(const k of ['KeyV','KeyG','KeyI'])validKeys.add(k);validKeys.add('KeyL');"),
])
