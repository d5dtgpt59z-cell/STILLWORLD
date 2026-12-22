from pathlib import Path
f=Path('work/combat/scene/harness.py')
s=f.read_text().replace("for k in ids:","for k in ids+[id+str(i) for id in ['venn','sable','pip'] for i in range(4)]:").replace("'scene.js'","'scene.js','battle.js','hud.js'").replace("'case.js'","'play.js'")
exec(s[:s.index(' for a in')]+'''
 for id in ['mine','bridge']:
  p.evaluate('boot',id)
  p.evaluate('()=>frame(0,null)');p.screenshot(path=here/(id+'-0.png'))
  if id=='mine':
   for i in (0,1):
    p.evaluate('i=>frame(0,i)',i);p.screenshot(path=here/(id+'-target'+str(i)+'.png'))
  n=0;c=0
  s=p.evaluate('()=>frame(1)')['state']
  seen=set()
  for step in range(1350):
   cmd=None
   if s['actor']>=0 and not s['result'] and not s['action']:
    c+=1
    index=1 if c<=3 else 0
    cmd=[index,next(e['i'] for e in s['enemies'] if e['hp']>0)]
   out=p.evaluate('args=>frame(...args)',[5,cmd])
   s=out['state']
   for e,d in out['events']:
    if e in ('impact','response','defeat','phase'):
     k=e+'-'+d.get('key','foe')
     if k in seen:continue
     seen.add(k)
     p.screenshot(path=here/(id+'-real-'+k+'.png'))
   if s['result']:
    p.evaluate('()=>frame(75)')
    p.screenshot(path=here/(id+'-real-'+s['result']+'.png'))
    print(id,s['result'],c,'commands',list(seen))
    break
 b.close()
''')
