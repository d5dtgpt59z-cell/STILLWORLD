from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
from finish import Finale,run
class Blocking(Finale):
 def wait(self,*a,**kw):
  r=super().wait(*a,**kw)
  if self.mode=='dialogue':
   for prefix,out in [('From the roof','chart'),('I copied that sheet','margin'),('You were','clerk'),('Six little arrows','arrow'),('Last one.','letter'),('I sent them back here','hush'),('Who told you','bess'),('My name’s Bess','witness'),('That’s my boy','witness'),('I could see you too','step')]:
    if self.s['line'].startswith(prefix) and self.s['reveal']>=len(self.s['line'])-2:
     self.page.screenshot(path=self.opts.out/(out+'.jpg'),quality=90)
  return r
 def play(self):
  for n,stage in [(9,'soundings'),(13,'sender')]:
   self.load_game();self.from_book(n);self.enter(stage);self.dialogue();self.wait(10)
   if n==9:
    self.use('office');self.use('coil');self.use('crane');self.press(*'wwdwe');self.dialogue()
   else:
    self.use('clerkCoat');self.use('pencil');self.use('claims')
  return {}
run(Blocking)
