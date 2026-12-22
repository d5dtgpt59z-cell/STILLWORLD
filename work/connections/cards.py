from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
from finish import Finale,run
class Cards(Finale):
 def play(self):
  for n,stage in [(2,'bough'),(3,'sound'),(4,'cantor'),(5,'quay'),(6,'city'),(7,'spire')]:
   self.load_game();self.from_book(n);self.enter(stage)
   if self.mode=='cinema':self.tap('x',4)
   self.wait(10)
   self.page.screenshot(path=self.opts.out/(str(n)+'.jpg'),quality=92)
   self.dialogue()
  return {}
run(Cards)
