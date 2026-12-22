from pathlib import Path
def edit(f,*pairs):
 p=Path(f+'.js');s=p.read_text()
 for a,b in pairs:
  assert a in s,(f,a)
  s=s.replace(a,b,1)
 p.write_text(s)
p=Path('roaming.js')
s=p.read_text();p.write_text(Path('../../work/chase/ai.txt').read_text()+s[s.index('window.RoadRoster'):])
edit('journey',('goal,chart,park}', 'goal,chart,park,footing}'))
edit('roaming',('function(api,id,seed){','''function(api,id,seed,footing){
 const pack=FieldPursuit((x,y)=>{const p=footing(x,y);return Math.hypot(x-p.x,y-p.y)<.01},62);'''),
('t+=dt;let best=null;', '''t+=dt;let best=null;
    const safe=hero.near==='end'||hero.near==='stop';
    const available=list.filter(q=>!api.flag(q.slot));
    // Some painted spawns sit on the shoulder. Start at the road edge.
    for(const q of available)if(!q.ready){Object.assign(q,footing(q.x,q.y));q.ready=true}
    const hit=pack.step(dt,hero,available,safe);'''),
('''const k=q.offset+(api.reduced?0:t*.86);
       q.px=q.x+Math.sin(k)*9;q.py=q.y+Math.cos(k*.72)*4;''','''const pos=pack.position(q);
       q.px=pos.x;q.py=pos.y;'''),
("if(hero.near==='end'||hero.near==='stop')best=null;","if(safe)best=null;else if(hit)best=list.find(q=>q.slot===hit.slot);"),
('near=best\n','near=best;return hit?best:null\n'),
('return {tick,draw,drawAlert','return {retreat:pack.retreat,tick,draw,drawAlert'),('x:q.x,y:q.y,kind:q.kind','x:q.px,y:q.py,kind:q.kind'))
edit('game',('Roadlife(api,to,seed)','Roadlife(api,to,seed,scene.footing)'),('foe=null;wild.tick','foe=null;wild.retreat();wild.tick'),('Walk past to avoid','Dodge or fight'),('if(wild&&!combat&&!travel){\n    wild.tick','if(wild&&!combat&&!travel&&!dialogue&&!overlay&&!transition&&!film){\n    const hit=wild.tick'),("if(q&&!flag('saw_'+q.kind))mark('saw_'+q.kind)","if(q&&!flag('saw_'+q.kind))mark('saw_'+q.kind);\n    if(hit)engage(hit)"))
edit('grove/chapter',('reset,rest}=TrailWalk(api,p,site,size);','reset,rest,open}=TrailWalk(api,p,site,size);\n const pack=FieldPursuit(open);'),('book.room=id;','pack.reset();book.room=id;'),("||awake()))","||awake())).map(pack.position)"),('api.fight(n,win=>{','api.fight(n,win=>{\n     pack.retreat();'),('move(dt);const n=closest();',"""move(dt);
   const hit=pack.step(dt,hero,mobs().filter(q=>q.kind!=='warden'));
   const n=hit||closest();"""),('lastNear=n?.slot\n','lastNear=n?.slot;\n   if(hit){rest();checkpoint();fight(hit)}\n'))
edit('grove/scene',("'Walk past'","'Dodge'"))
edit('voyage/chapter',('=walker;','=walker;\n const pack=FieldPursuit(walker.open);'),("dir='N',begin=false){","dir='N',begin=false){\n   pack.reset();"),('return [{kind,slot,x,y,range','return [pack.position({kind,slot,x,y,range'),("'Guardian':'Walk past')}]","'Guardian':'Dodge')})]"),('if(q.slot){\n      api.fight(q,won=>{','''if(q.slot)return fight(q);
   if(!view.visit?.(q.id,journey))story.visit(q.id,journey)
 }
 function fight(q){
      api.fight(q,won=>{
        pack.retreat();'''),('''});return
   }
   if(!view.visit?.(q.id,journey))story.visit(q.id,journey)''','''})'''),('age+=dt;move(dt);\n   const n=near();',"""age+=dt;move(dt);
   const hit=pack.step(dt,hero,monsters().filter(q=>q.slot!==story.boss));
   const n=hit||near();"""),('lastNear=n?.slot\n','lastNear=n?.slot;\n   if(hit){rest();checkpoint();fight(hit)}\n'))
edit('copper/works',('=walk;','=walk;\n const pack=FieldPursuit(walk.open,90);'),('dir,quiet=false){','dir,quiet=false){\n   pack.reset();'),('return {id:slot,kind,slot','return pack.position({id:slot,kind,slot'),(":'Optional')}"," : 'Dodge')})"),('api.fight(q,won=>{','api.fight(q,won=>{\n     pack.retreat();'),('walk.move(dt);',"""walk.move(dt);
   const beast=monster();
   const hit=pack.step(dt,hero,beast&&beast.slot!=='stoker'?[beast]:[]);
   if(hit){rest();save();return fight(hit)}"""))
edit('dungeons/walk',('return {hero,move,reset,rest,party}',"""function open(x,y){
   return edges.some(e=>{
     if(map===FieldAtlas[2]&&x>525&&x<820&&y<632&&(e.ay>=500||e.by>=500))return false;
     const t=min(e.len,max(0,(x-e.ax)*e.dx+(y-e.ay)*e.dy));
     return hypot(x-e.ax-t*e.dx,y-e.ay-t*e.dy)<=e.r
   })
 }
 return {hero,move,reset,rest,party,open}"""))
edit('dungeons/route',('=walk;','=walk;\n const pack=FieldPursuit(walk.open);'),('walk.reset(x,y,dir,under);','pack.reset();walk.reset(x,y,dir,under);'),('return {id:slot,kind:q.kind','return pack.position({id:slot,kind:q.kind'),("Optional'}","Dodge'})"),("if(q.slot){api.fight(q,won=>{save();api.tip(won?'Patrol cleared.':goal())});return}","if(q.slot)return fight(q);"),('function ambient(dt){',"""function fight(q){
   api.fight(q,won=>{pack.retreat();save();api.tip(won?'Patrol cleared.':goal())})
 }
 function ambient(dt){"""),('walk.move(dt);','walk.move(dt);\n   const hit=pack.step(dt,hero,[enemy()],hero.under);'),('const foe=near(pts);','const foe=hit||near(pts);'),("nearLast=foe?.slot||''","nearLast=foe?.slot||'';\n   if(hit){rest();save();fight(hit)}"))
