import pathlib,sys
sys.path.insert(0,str(pathlib.Path('tests').resolve()))
from campaign import FirstRoad,run
class Reload(FirstRoad):
 def play(self):
  self.opts.all=self.opts.wild=False
  self.url=self.opts.html.resolve().as_uri()
  self.page.goto((self.opts.html.resolve().parent/"backup/STILLWORLD-First-Light.html").as_uri())
  self.page.wait_for_function('!!window.sliceReady',polling=50)
  return super().play()
 def road(self,name):
  self.enter(name)
  if name=='coast':return super().road(name)
  before=self.s['flags']
  self.page.goto(self.url)
  self.page.wait_for_function('!!window.sliceReady',polling=50)
  self.wait(4)
  assert self.s['titleMenu']['selected']=='Continue'
  self.tap()
  self.enter('east')
  self.wait(10)
  assert self.s['flags']==before
  self.page.screenshot(path=self.opts.out/'continue.jpg')
  raise Verified
class Verified(Exception):pass
class Check(Reload):
 def play(self):
  try:super().play()
  except Verified:return dict(loadedOldSave=True)
  raise RuntimeError()
run(Check)
