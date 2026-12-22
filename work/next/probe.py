import sys,pathlib
sys.path.insert(0,str(pathlib.Path('tests').resolve()))
from campaign import FirstRoad,run
class Done(Exception):pass
class Probe(FirstRoad):
 def play(self):
  self.page.goto(self.opts.html.resolve().as_uri())
  self.page.wait_for_function('!!window.sliceReady',polling=50)
  self.seen=set();self.opts.all=self.opts.wild=False
  self.page.evaluate("""()=>{let old=RidgeType.draw;window.labels=[];RidgeType.draw=(c,text,x,y,...args)=>{if(x===0&&y===0&&c.getTransform().e===95&&c.getTransform().f===64)labels.push(text);return old(c,text,x,y,...args)}}""")
  try:super().play()
  except Done:pass
  return dict(labels=list(self.seen))
 def wait(self,*a,**kw):
  super().wait(*a,**kw)
  msg=self.page.evaluate('()=>labels.splice(0).pop()')
  if msg and msg not in self.seen:
   self.seen.add(msg)
   print('TASK',self.stage,msg,flush=True)
   self.page.screenshot(path=self.opts.out/('%02d-%s.jpg'%(len(self.seen),self.stage)))
  if self.stage=='bridge':raise Done
run(Probe)
