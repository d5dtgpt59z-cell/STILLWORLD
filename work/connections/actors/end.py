from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
from finish import Finale,run
class Review(Finale):
 def wait(self,*a,**kw):
  r=super().wait(*a,**kw)
  if self.mode=='dialogue':
   for prefix,out in [('There’ll be somebody','lastLight'),('The passengers have','Kit'),('I’ll send somebody','sable'),('I see you’ve brought','Dad'),('Is the clock still','meal'),('I’ll be on the step','waiting'),('Two.','dadThere'),('I told you not','clock'),('Give me the note','reed'),('There’s a piece of slate','slate'),('Whose little boots','boots'),('Get the left','morning'),('It’s a delivery slip','letter'),('I request shelter','shelter')]:
    if self.s['line'].startswith(prefix) and self.s['reveal']>=len(self.s['line'])-2:
     self.page.screenshot(path=self.opts.out/(out+'.jpg'),quality=90)
  return r
run(Review)
