from pathlib import Path
def sub(file,a,b):
 p=Path(file);s=p.read_text()
 assert a in s,a
 p.write_text(s.replace(a,b,1))
p=Path('grove/chapter.js')
s=p.read_text()
walk=s[s.index(' function move(dt)'):s.index(' function ambient(dt)')]
inside=s[s.index(' function inside(poly'):s.index(' function roll()')]
Path('grove/walk.js').write_text("""// The feet follow the edges traced on each illustration. Companions
// retrace distance on the same route, even after a turn or a change in zoom.
window.TrailWalk=function(api,p,site,size){
 const {keys,checkpoint}=api,{abs,min,max,floor,ceil,hypot}=Math,G=TrailGrowth;
 const hero={x:0,y:0,dir:'N',stride:0,distance:0,speed:0,run:false,idle:1,walking:false};
 let path=[],standing=false;
 function rest(){hero.walking=false;hero.speed=0;hero.idle=1;keys.clear()}
 function reset(x,y,dir='N'){
   if(!Number.isFinite(x+y)||!open(x,y))[x,y]=site().spawn;
   Object.assign(hero,{x,y,dir,distance:0,stride:0,run:false});
   rest();path=[{x,y,d:0}];standing=false
 }
"""+inside+walk.replace('site().desk?1.23:1','site().speed||(site().desk?1.23:1)').replace('hero.distance-270','hero.distance-max(270,140*size())')+""" return {hero,move,party,rest,reset,open}
};
""")
s=s.replace(walk,'').replace(inside,'').replace("const hero={x:0,y:0,dir:'N',stride:0,distance:0,speed:0,run:false,idle:1,walking:false};","").replace("let path=[],clock=0,age=0,fade=0,roster=[],standing=false,lastNear=null;","let clock=0,age=0,fade=0,roster=[],lastNear=null;")
s=s.replace(" const opened=", " const {hero,move,party,reset,rest}=TrailWalk(api,p,site,size);\n const opened=")
s=s[:s.index(' function rest(){')]+s[s.index(' function place('):]
s=s[:s.index('   if(!open(x,y)')]+"""   reset(x,y,dir);"""+s[s.index('roll();age=0'):]
p.write_text(s)
sub('index.html','<script src="grove/chapter.js">','<script src="grove/walk.js"></script>\n<script src="grove/chapter.js">')
p=Path('towns.js');s=p.read_text()
g=s[s.index('  const edge=bay?')+len('  const edge=bay?'):s.index('  ]:[\n    [745,920]')]+'  ]'
s=s.replace('  const edge=bay?'+g,'  const edge=bay?LanternStreets')
p.write_text('window.LanternStreets='+g+';\n'+s)
p=Path('grove/scene.js')
s=p.read_text().replace('function(api,growth,book){','function(api,growth,book,extension){\n const rooms=extension?.rooms||GrovePlaces;').replace('GrovePlaces[room]','rooms[room]').replace("'pip','morrow'","'pip','morrow','orrik','vesper'")
s=s.replace("const fly=n.kind==='ray',boss=n.kind==='warden';","const fly=['ray','lacewing','whistle'].includes(n.kind),boss=['warden','choir'].includes(n.kind);")
s=s.replace("if(api.lineKey==='gMap')","if(extension?.intro(t))return;\n   if(api.lineKey==='gMap')")
s=s.replace("const plan=rooms[room],indoor=!!plan.desk;","const plan=rooms[room],indoor=!!plan.desk;")
s=s.replace("const z=cam?.z||[.75,1,1.25][api.zoom];","const z=cam?.z||(plan.zoom||[.75,1,1.25])[api.zoom];")
s=s.replace("if(indoor)IndoorView.draw(c,im,plan,t);else living(room,t);","if(indoor)IndoorView.draw(c,im,plan,t);else if(!extension)living(room,t);\n   extension?.light(room,t,shine,lamp);")
s=s.replace("const cast=party.slice();","const cast=party.slice();")
s=s.replace("   for(const n of monsters){","   extension?.people(room,cast,t);\n   for(const n of monsters){\n     if(n.enemies){n.enemies.forEach((kind,j)=>cast.push({...n,kind,x:n.x+(n.enemies.length===1?0:j?63:-56),y:n.y+(j?12:0)}));continue}")
s=s.replace("if(p.copy)c.scale","if(p.scale)c.scale(p.scale,p.scale);\n     if(p.copy)c.scale")
s=s.replace("if(p.name)villager(p,t);","if(p.resident!=null){shadow(18);c.drawImage(im[p.sheet||'residents'],64*(floor(t*4)%17),96*p.resident,64,96,-32,-90,64,96)}\n     else if(p.name)villager(p,t);")
s=s.replace("   if(hidden)return;","   extension?.overlay(room,t);\n   if(hidden)return;")
s=s.replace("indoor&&['moss','rue','tansy'].includes(q.id)","indoor&&plan.stops[0][0]===q.id").replace("indoor&&['moss','rue','tansy'].includes(target.id)","indoor&&plan.stops[0][0]===target.id").replace("indoor&&['rue','tansy','moss'].includes(near.id)","indoor&&plan.stops[0][0]===near.id")
s=s.replace("const label=near.label+","const label=near.alert||near.label+")
s=s.replace("banner(c,near.label,x,max(76,min(y,hero.y*z-oy)-131*(plan.scale||1.12)*z))","if(near.low)banner(c,near.label,480,467);\n       else banner(c,near.label,x,max(76,min(y,hero.y*z-oy)-131*(plan.scale||1.12)*z))")
p.write_text(s)

