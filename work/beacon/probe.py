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
 def sample(self):
  return self.page.evaluate("""()=>{const c=document.querySelector('#view').getContext('2d'),m=c.getImageData(778,420,168,105).data,a=[];
  for(let i=0;i<m.length;i+=4)if(m[i]===86&&m[i+1]===255&&m[i+2]===240||m[i]===39&&m[i+1]===141&&m[i+2]===153)a.push([778+i/4%168,420+Math.floor(i/672),m[i]]);
  return a}""")
 def road(self,name):
  self.enter(name)
  if name!='coast':raise Done
  for mode in ['no-preference','reduce']:
   self.page.emulate_media(reduced_motion=mode)
   shades=set()
   for i in range(12):
    self.wait(2)
    a=self.sample()
    if not a:continue
    x,y,h=a[0]
    print(mode,x,y,h,flush=True)
    if h not in shades:self.page.screenshot(path=self.opts.out/(mode+str(h)+'.png'))
    shades.add(h)
    assert x==805 and 448<=y<=449
   assert shades==({86} if mode=='reduce' else {39,86}),shades
  self.page.emulate_media(reduced_motion='no-preference')
  super().road(name)
  assert {810,819}<=self.seen,self.seen
  raise Done
 def wait(self,*a,**kw):
  super().wait(*a,**kw)
  if self.stage=='coast' and not self.s.get('travel') and self.mode=='travel':
   a=self.sample()
   if a:
    x=a[0][0]+5
    if x not in self.seen:
     self.seen.add(x)
     print('road',x,flush=True)
     self.page.screenshot(path=self.opts.out/('road%d.png'%x))
run(Probe)
