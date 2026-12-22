from pathlib import Path
w=Path(__file__).resolve().parent
s=w.parents[1]/'outputs/STILLWORLD-First-Light'
def edit(f,*changes):
 text=(w/'backup/source'/f).read_text()
 for a,b in changes:
  assert text.count(a)==1,(f,a)
  text=text.replace(a,b)
 (s/f).write_text(text)
(s/'machines.js').write_text((w/'machines.js').read_text())
edit('index.html',('<script src="ensemble.js">','<script src="machines.js"></script>\n<script src="ensemble.js">'))
edit('home-art.js',('const files={','const files={'+(w/'files.json').read_text()[1:-1]+','))
edit('combat/scene.js',('   let pins;','   let pins;\n   const machine=s.arena||(s.boss.name==="Last Watch"?"watchLight":boss?s.id:null);'),('opponents.draw(s.enemies[0],a,motion)','opponents.draw(s.enemies[0],a,motion,machine)') if False else ('const lead=opponents.draw(s.enemies[0],a,motion);\n     const partner','const lead=opponents.draw(s.enemies[0],a,motion,machine);\n     const partner'),('pins=opponents.draw(s.boss,a,motion)','pins=opponents.draw(s.boss,a,motion,machine)'))
edit('combat/puppet.js',('function draw(b,a,motion){','function draw(b,a,motion,machine){'),('   const guardian=BellBattle.rules.champions[id],postal=',"""   if(machine&&im['iron_'+machine]){
     const pins=Machines.battle(c,im,machine,b,a,motion?clock:0,hurt,fall,motion);
     if(!dead&&b.mark)compass(...pins.eye,34,motion?clock:0);
     return pins
   }
   const guardian=BellBattle.rules.champions[id],postal="""))
edit('combat/field.js',('window.FieldBoss=function(im,id){',"""window.FieldBoss=function(im,id){
 const key=Machines.key(id);
 if(im['iron_'+key])return (c,t,alert,width)=>Machines.paint(c,im,key,0,0,width,width*.81,t,alert?.72:0,1,0,true);"""))
edit('grove/scene.js',("     // Drop toward the floor as the fins open above the gauge.\n     if(n.kind==='ray')c.translate(0,(hot?110:0)+R(8*sin(t*2.35)));",""))
edit('combat/guide.js',(' function study(id){',""" function study(id){
   const machine=Machines.key(id);
   if(id!=='ray'&&im['iron_'+machine])return (clock,move,phase)=>{
     Machines.paint(c,im,machine,236,354,355,274,freeze?0:clock,freeze?0:Math.max(0,1-Math.abs(clock-1)*3),phase||1,0,true)
   };"""))
