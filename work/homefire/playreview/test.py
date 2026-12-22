import sys,pathlib
sys.path.insert(0,str(pathlib.Path('tests').resolve()))
from finish import Finale,run
class Review(Finale):
 def play(self):
  self.load_game();self.from_book(15);self.enter("minutes");self.dialogue()
  self.page.screenshot(path=self.opts.out/'walk.png')
  self.tap('h');self.page.screenshot(path=self.opts.out/'pause.png');self.tap('h')
  for _ in range(2):self.use(self.d['goal'])
  self.use('bell');self.use('gate')
  if self.mode=='cinema':self.watch_film('threshold')
  self.wait(7);self.page.screenshot(path=self.opts.out/'entry.png')
  self.go('archive');self.page.screenshot(path=self.opts.out/'near.png')
  self.tap()
  for i in range(80):
   self.wait(400,['win','loss','command'])
   print(i,self.mode,self.d.get('party'),self.d.get('enemies'),flush=True)
   if i in (0,10,20,30) or self.mode!='command':self.page.screenshot(path=self.opts.out/f'command{i}.jpg')
   if self.mode!='command':break
   self.tap('Digit1')
   if self.mode=='target':self.tap()
  return dict(result=self.mode,turns=i)
run(Review)
