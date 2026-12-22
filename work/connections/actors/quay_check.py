from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
from finish import Finale,run
class Blocking(Finale):
 def wait(self,*a,**kw):
  r=super().wait(*a,**kw)
  if self.mode=='dialogue':
   for prefix,out in [('Be very careful','quay'),('Excuse me.','city')]:
    if self.s['line'].startswith(prefix) and self.s['reveal']>=len(self.s['line'])-2:
     self.page.screenshot(path=self.opts.out/(out+'.jpg'),quality=90)
  return r
 def play(self):
  for n,stage in [(5,'quay'),(6,'city')]:
   self.load_game();self.from_book(n);self.enter(stage);self.dialogue();self.wait(10)
   if n==5:
    self.use('noll',(752,751))
   else:
    self.use('hush')
  return {}
run(Blocking)
