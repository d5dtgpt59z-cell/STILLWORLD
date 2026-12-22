from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
from finish import Finale,run
class Demo(Finale):
 def play(self):
  self.load_game()
  def snap(n):
   self.wait(18);self.page.screenshot(path=self.opts.out/(n+'.png'))
   print(n,self.mode,(self.s.get('pause') or {}).get('selected'),flush=True)
  snap('title')
  self.from_book(14); self.enter('doorway');snap('opening');self.dialogue();self.wait(15)
  self.tap('h');snap('pause')
  for i in range(12):
   if (self.s.get('pause') or {}).get('selected')=='settings':
    self.tap();snap('settings');self.tap('x');break
   self.tap('s')
  self.tap('h');self.tap('k');snap('party');self.tap('Digit2');snap('gear');self.tap('e');snap('equip');self.tap('x');self.tap('Digit3');snap('lineup');self.tap('k');self.tap('l');snap('quests');self.tap('l');self.tap('b');snap('guide')
  return {}
run(Demo)
