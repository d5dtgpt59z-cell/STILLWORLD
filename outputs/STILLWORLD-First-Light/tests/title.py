"""Title and first-save regression. Uses only player controls and a fresh browser profile."""
import sys
sys.dont_write_bytecode=True
from finish import Finale,run

class Menu(Finale):
    def play(self):
        self.load_game()
        title=self.s["titleMenu"]
        self.check(title['options']==['Start','Continue','Options'] and title['selected']=='Start','Unexpected commands')
        self.check(self.s['chapterSelect'] is None,'Unexpected chapter selection')
        self.wait(8)
        self.shot('start')
        self.press('s','e')
        self.check(self.s['tab']==5 and self.mode=='paused','Options unavailable')
        self.shot('options')
        self.press('x','w')
        self.check(self.s['titleMenu']['selected']=='Start','Did not return to Start')
        self.tap()
        self.enter('ridge')
        self.check(self.s['chapterSelect'] is None and self.mode=='cinema' and self.s['film']['id']=='ridge','Opening missing')
        self.wait(12*20+225)
        self.shot('ridge')
        self.press('x','h','r')
        self.enter('title')
        self.check(self.s['titleMenu']['selected']=='Continue','Default missing after first save')
        self.shot('return')
        self.press('w','e')
        self.check(self.mode=='choice' and self.s['selection']==0 and self.s['chapterSelect'] is None,'Unsafe reset')
        self.tap()
        self.check(self.s['titleMenu']['selected']=='Continue','Cancelled reset')
        self.tap()
        self.enter('ridge')
        self.check(self.s['chapterSelect'] is None and self.s['slot']==1,'Wrong return')
        self.check(self.mode=='ridge' and self.d['id']=='stranger','Continue replayed the opening')
        return dict(options=title['options'],start='ridge',selectedOnReturn='Continue',cancelReset=True,slot=1)

if __name__=='__main__':run(Menu)

