from pathlib import Path
d=Path('../../work/eight/battle')
def rewrite(path,ranges,replace):
 p=Path(path)
 s=p.read_text()
 for a,b,v in ranges:
   i=s.index(a);j=s.index(b,i+1)
   s=s[:i]+v+s[j:]
 for a,b in replace:
   assert s.count(a)==1,(path,a,s.count(a))
   s=s.replace(a,b)
 p.write_text(s)
rewrite('combat/battle.js',[
 (' // Companions travel', ' function plan(', (d/'summons.js').read_text()),
 ("   else if(s.pet?.trick==='pounce'", ' }\n function expose(', ''),
 ("   if(p.hp&&p.hp*2<p.max&&","   const borrow=", ''),
 ('     if(a.pounce&&','     if(a.returnType&&','')
],[
 ('and -2 for the phase break.', '-2 for a phase break, -3 for a summon.'),
 ('   const guarded=p.guard,damage=guarded?Math.ceil(amount/4):amount;\n   p.guard=false;p.hp=',"""   const guarded=p.guard,power=guarded?Math.ceil(amount/4):amount;
   const absorbed=Math.min(power,p.ward||0),damage=power-absorbed;
   p.guard=false;
   if(absorbed){
     p.ward-=absorbed;
     if(!damage){emit('block',{target:p.i,foe:e.i,kind:'ward'});return}
   }
   p.hp="""),
 ("   if(a.actor===-1){enemyImpact", "   if(a.actor===-3){perform(a);return}\n   if(a.actor===-1){enemyImpact"),
 ('return {s,tick,list,choose,cycle,canAct,available};','return {s,tick,list,choose,cycle,canAct,available,summon,summonBlock};')
])
