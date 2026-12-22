import sys,runpy,json
from pathlib import Path
sys.path.insert(0,str(Path('tests').resolve()))
from run import Walk
from campaign import Campaign,run
old=Walk.wait
seen=set()
def wait(g,*args,**kw):
 r=old(g,*args,**kw)
 if g.mode=='dialogue' and g.s.get('speaker') and not g.s.get('transition'):
  who=g.s['speaker']
  room=g.d.get('room') or g.stage
  name=f'{g.stage}-{room}-{who}'
  if name not in seen and (who in ['Dad','Bess','Bryn','Mrs. Fenn','Kit','Morrow','Noll','Hush','Vesper','Orrik','Sable','Pip','Venn']):
   seen.add(name)
   name=name.replace('/','_')
   g.page.screenshot(path=g.opts.out/(name+'.jpg'),quality=83)
   with (g.opts.out/'frame-log.txt').open('a') as f:print(name,g.s['line'].replace('\n',' '),file=f)
 return r
Walk.wait=wait
run(Campaign)
