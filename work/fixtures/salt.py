import sys
sys.path.insert(0,'tests')
from finish import Finale,run
class Docks(Finale):
 def play(self):
  self.chapter=9
  self.load_game();self.from_book(9);self.enter('soundings');self.dialogue()
  self.wait(20);self.shot('pilgrim')
  self.use('office');self.use('coil');self.use('crane')
  self.press(*'wwdwe');self.dialogue();self.use('steps')
  self.wait(12);self.shot('saltmead')
  for point in ['oven','capstan','lowerBell']:
   self.go(point);self.wait(8);self.shot(point);self.tap();self.dialogue()
   if point=='lowerBell':break
  return {'visited':['pilgrim','saltmead','oven','capstan','lowerBell']}
run(Docks)
