import sys
sys.path.insert(0,'tests')
from campaign import Campaign,FirstRoad,run
class Path(FirstRoad):
 def wait(self,ticks=1,stop=()):
  result=super().wait(ticks,stop)
  if self.s and self.stage in ('east','north') and self.mode=='travel' and not self.s.get('travel'):
   d=self.d
   x,y=d['x'],d['y']
   for name,u,v in [('post',944,882),('arch',928,775),('ruins',1200,559),('bridge',1325,556),('wire',867,381),('mill',767,241)]:
    dist=(x-u)**2+(y-v)**2
    if dist<self.frames.get(name,120**2):
     self.frames[name]=dist
     self.page.screenshot(path=self.opts.out/(name+'.png'))
  return result
class Review(Campaign):
 def play(self):
  self.begin_reports();self.opts.all=self.opts.wild=False
  self.load_game();first=Path(self.page,self.opts,None);first.frames={}
  first.victories=self.victories
  first.play()
  return dict(closest=first.frames)
run(Review)
