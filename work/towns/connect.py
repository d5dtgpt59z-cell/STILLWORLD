from pathlib import Path
def edit(name,*pairs):
 p=Path(name)
 s=(Path('../../work/towns/previous/source')/p).read_text()
 for a,b in pairs:
  assert s.count(a)==1,(a,s.count(a))
  s=s.replace(a,b)
 p.write_text(s)
edit('index.html',('<script src="game.js"></script>', '\n'.join(f'<script src="{f}.js"></script>' for f in ['compact/stamps']+['neighborhoods/'+f for f in ['harbor','streets','interiors','terraces','places','stories','view','routes']]+['game'])))
edit('game.js',('const next={version:1,stage,grove:journal','const next={version:1,stage,townWalk:scene?.townWalk?.(),grove:journal'),
 ('const state=scene?.state?.(),pos=isTown','const state=scene?.townPosition?.()||scene?.state?.(),pos=isTown'),
 ('scene.begin()\n }\n else if(voyage())','scene.begin();scene=TownRoutes(api,growth,stage,scene,resume?.townWalk)\n }\n else if(voyage())'),
 ('scene.begin();\n    if(growth.trip)','scene.begin();scene=TownRoutes(api,growth,stage,scene,resume?.townWalk);\n    if(growth.trip)'),
 ("   const intro=to==='works'", "   scene=TownRoutes(api,growth,stage,scene,resume?.townWalk);\n   const intro=to==='works'"),
 ('function storyPages(key){','function storyPages(key){'),
 ("   const lines=[''];\n   for(const word of row.slice(3).trim().split(/\\s+/)){","   return textPages(key,speaker,face,row.slice(3))\n })\n}\nfunction textPages(key,speaker,face,text){\n   const lines=[''];\n   for(const word of text.trim().split(/\\s+/)){"),
 ("   return pages\n })\n}\nfunction announce", """   return pages
}
function localLine(speaker,text){
 moveFocus();
 dialogue={pages:textPages('townLamp',speaker,0,text),page:0,reveal:0,pageTime:clock,after:null};
 fx.cue('open');announce()
}
function announce"""),
 ('const api={c,im,keys,chart:', 'const api={c,im,keys,passage:{},localLine,chart:'),
 (" return (outing||scene)?.notes?.()||["," const pages=(outing||scene)?.notes?.()||["),
 (".filter(r=>r[0])\n}\nfunction travelingParty", """.filter(r=>r[0])
 const note=!outing&&scene?.neighborhoodNote?.();
 return note?[...pages.slice(-6),note]:pages
}
function travelingParty"""))
edit('towns.js',('    if(bay)sign(t);','    if(bay)sign(t);\n    api.passage?.paint?.(h,t);'),
('  return {tick,key,draw,state,points}',"""  function relocate(x,y,dir){
    if(!open(x,y))throw Error('Unreachable doorstep in '+id);
    Object.assign(h,{x,y,dir,idle:1,speed:0,run:false});camera(true,0)
  }
  return {tick,key,draw,state,points,relocate}"""))
edit('grove/inside.js',('IndoorView.draw(c,im,room,t);','IndoorView.draw(c,im,room,t);api.passage?.paint?.(h,t);'))
edit('grove/coast.js',('function enter(){','function enter(spawn=null){'),('room=TownInterior(api,id,null,use);','room=TownInterior(api,id,spawn,use);'),
 ("     chart:()=>room?", """     arrive(target,x,y,dir){
       if(target===id){
         const front=town.points.find(q=>q.id===(bay?'chandlery':'house'));
         town.relocate(front.x,front.y,'S');
         enter({x,y,dir})
       }else{
         room=null;town.relocate(x,y,dir);api.fx('door');api.checkpoint()
       }
     },
     chart:()=>room?"""))
edit('grove/walk.js',('const open=(x,y)=>inside(site().bounds,x,y)','const open=(x,y)=>site().open?site().open(x,y):inside(site().bounds,x,y)'))
edit('grove/scene.js',('   extension?.light(room,t,shine,lamp);','   extension?.light(room,t,shine,lamp);\n   api.passage?.paint?.(hero,t);'),(' return {render,finish}', ' return {render,finish,person}'))
edit('grove/chapter.js',('place(id,x,y,dir);fade=api.reduced?0:.42','place(id,x,y,dir);fade=api.reduced||api.passage?.moving?0:.42'))
edit('voyage/chapter.js',('fade=api.reduced||begin?0:.36','fade=api.reduced||begin||api.passage?.moving?0:.36'))
edit('dungeons/chart.js',('const pic=im[plan.art]', 'const pic=plan.picture||im[plan.art]'))
edit('combat/growth.js',('function restore(saved){',"""// A lamp pays once, even when the player comes back in a different era.
// Rebuild earned coins before replaying purchases, just like chest receipts.
const townLamps={bay:1,works:1,wood:2,rill:3,abbey:4,sky:4,quay:5,city:6,lane:7,pilgrim:9};
function lightTown(p,id){
 if(!Object.hasOwn(townLamps,id)||townLamps[id]>chapterOf(p)||p.lamps?.[id])return false;
 (p.lamps??={})[id]=true;p.coins+=12;return true
}
function restore(saved){"""),
 (' restoreDeep(p,saved.deep);',""" restoreDeep(p,saved.deep);
 for(const id of Object.keys(townLamps))if(saved.lamps?.[id]===true)lightTown(p,id);"""),
 ('root.TrailGrowth={deepLoot','root.TrailGrowth={lightTown,deepLoot'))
