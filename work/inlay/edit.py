from pathlib import Path
def load(f): return Path(f).read_text()
for f in ['local-survey.js','world/survey.js']:
 s=load('backup/source/'+f)
 if f=='world/survey.js':
  s=s.replace('     row.push(tile)',load('grain.js')+'     row.push(tile)')
 else:
  for at,file in [('   if(water){\n     for(let y=0;y<H;y++)','surface'),('   const propList=[];','landscape'),('   propList.sort','finish')]:
   assert s.count(at)==1
   s=s.replace(at,load(file+'.js')+at)
 Path('staging/STILLWORLD-Compact/'+f).write_text(s)
def update(name,fun):
 p=Path('staging/STILLWORLD-Compact/'+name)
 p.write_text(fun(p.read_text()))
update('world/survey.js',lambda s:s.replace('     continue\n   }\n   if(n&&ground',load('road.js')+'     continue\n   }\n   if(n&&ground'))
update('local-survey.js',lambda s:s.replace('if(!inside&&!water&&!industrial&&!field&&!plan.edges)','if(!arena&&!forest&&!inside&&!water&&!industrial&&!field&&!plan.edges)').replace("prop(x,y,'hall',84,rnd()", "prop(x,y,roll(6)?'hall':'spire',74+roll(15),rnd()").replace("else {box(u,v,13,5", "else if(v%76>59||v%76<9){box(u,v,13,5").replace('const u=x+R(12*rnd()),v=y+R(9*rnd());','const u=x+R(12*rnd()),v=y+R(9*rnd());if(arena&&v<60&&!industrial&&!inside)continue;'))
s=load('backup/source/world/landmarks.js')
update('world/landmarks.js',lambda _:s[:s.index("     else if(kind==='hall')")]+load('arch.js')+s[s.index("     else if(kind==='gate')"):])
