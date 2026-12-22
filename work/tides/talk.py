import sys
sys.path.insert(0,'tests')
from campaign import Campaign,FirstRoad,run
class Path(FirstRoad):
 def wait(self,ticks=1,stop=()):
  result=super().wait(ticks,stop)
  if self.s and self.stage in ('east','north') and self.mode=='travel' and not self.s.get('travel') and not self.s.get('transition') and not self.s.get('encounter'):
   self.road=True
   self.page.keyboard.press('0')
   self.page.evaluate('window.__walkSlice([45,[],false])')
   d=self.page.evaluate('sliceState()')
   print(d['mode'],d['speaker'],d['line'],flush=True)
   assert d['mode']=='dialogue'
   self.page.screenshot(path=self.opts.out/'talk.png')
   self.page.keyboard.press('e')
   self.page.evaluate('window.__walkSlice([48,[],false])')
   d=self.page.evaluate('sliceState()')
   print(d['mode'],d['speaker'],d['line'],flush=True)
   assert d['mode']=='dialogue'
   self.page.screenshot(path=self.opts.out/'reply.png')
   raise StopIteration
  return result
class Review(Campaign):
 def play(self):
  self.begin_reports();self.opts.all=self.opts.wild=False
  self.load_game();first=Path(self.page,self.opts,None)
  first.victories=self.victories
  try:first.play()
  except StopIteration:return dict(talk=True)
  raise ValueError()
run(Review)
